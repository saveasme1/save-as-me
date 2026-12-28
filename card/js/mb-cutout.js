/* Full resolution cutout review. The source Fabric image changes only on Apply. */
(function () {
  'use strict';
  if (window.MbCutout) return;
  const load = async url => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  };

  window.MbCutout = async function ({ source, request }) {
    const original = await load(source);
    if (!original.width || original.width * original.height > 16000000)
      throw new Error('1,600만 화소 이하의 사진을 선택해 주세요.');
    const modal = document.createElement('dialog');
    modal.id = 'mbCutoutDialog';
    modal.setAttribute('aria-label', '배경 제거');
    modal.style.cssText = 'padding:0;border:none;border-radius:18px;width:min(632px,96vw);max-width:96vw;max-height:96dvh;margin:auto;background:white;color:#1a2131;box-shadow:0 20px 80px #0e183533;';
    const root = document.createElement('div');
    modal.append(root);
    const ui = root.attachShadow({mode:'open'});
    ui.innerHTML = `
      <style>
        *{box-sizing:border-box}
        section{font:14px/1.48 system-ui,sans-serif;letter-spacing:-.02em;padding:20px;display:grid;gap:12px}
        h2{font-size:20px;letter-spacing:-.04em;margin:0;flex:1}
        header,nav,footer,.tools,label{display:flex;align-items:center;gap:6px}
        button{font:inherit;font-weight:600;cursor:pointer;color:#313949;background:#f2f4f7;
          border:1px solid transparent;border-radius:9px;min-height:39px;padding:7px 13px;white-space:nowrap}
        button:hover:enabled{border-color:#98a4ba}
        button:disabled{opacity:.42;cursor:default}
        button[aria-pressed=true],#apply{background:#20273a;color:white}
        button:focus-visible{outline:3px solid #5980ed;outline-offset:1px}
        #compare{background:white;border-color:#dde1e9}
        #compare[aria-pressed=true]{background:#eaf0ff;color:#244cbe}
        nav button,footer button{flex:1}
        p{font-size:13px;color:#5d6576;margin:0;min-height:3em}
        #stage{position:relative;border-radius:10px;background:repeating-conic-gradient(#e7e9ee 0 25%,#fafbfc 0 50%) 0 0/20px 20px;
          height:clamp(160px,45dvh,450px);overflow:auto;overscroll-behavior:contain}
        #space{display:grid;place-items:center;width:100%;height:100%}
        canvas{display:block;touch-action:none;cursor:crosshair}
        canvas.pan{touch-action:auto;cursor:auto}
        #ring{position:fixed;pointer-events:none;transform:translate(-50%,-50%);border-radius:100%;border:1px solid white;box-shadow:0 0 0 1px #192132}
        .tools{flex-wrap:wrap}
        label{flex:1;min-width:92px;white-space:nowrap;padding:0 4px}
        input{width:100%;min-width:42px;accent-color:#293551}
        #apply{flex:1.75}
        footer{padding-top:12px;border-top:1px solid #eaecf1}
        @media(max-width:510px),(max-height:650px){
          section{padding:14px;gap:9px;font-size:13px}button{padding:6px 9px;min-height:38px}
          .tools label{order:5;flex-basis:100%;min-height:30px}
          .tools button{flex:1}#stage{height:clamp(152px,40dvh,344px)}
        }
      </style>
      <section>
        <header><h2>배경 제거</h2><button id="compare" aria-pressed="false">원본 보기</button></header>
        <nav aria-label="제거 방식"><button id="photo">AI 사진 분리</button><button id="solid">단색 제거</button><button id="manual">직접 지우기</button></nav>
        <p role="status">사진은 메이커브릿지 서버에서만 처리해요. 로고는 단색 제거를 써 보세요.</p>
        <div id="stage"><div id="space"><canvas aria-label="브러시로 지우거나 복원할 사진"></canvas></div><div id="ring" hidden></div></div>
        <div class="tools">
          <button id="erase">지우기</button><button id="restore">복원</button>
          <label>크기<input type="range" min="3" max="90" value="26" aria-label="브러시 크기"></label>
          <button id="zoom" aria-label="미리보기 배율 변경">1×</button>
          <button id="undo">되돌리기</button>
        </div>
        <footer><button id="cancel">취소</button><button id="apply">적용하기</button></footer>
      </section>`;
    const el = id => ui.getElementById(id);
    const backdrop = document.createElement('style');
    backdrop.textContent = '#mbCutoutDialog::backdrop{background:rgba(20,26,45,.46)}';
    modal.append(backdrop);
    const surface = ui.querySelector('canvas'), status = ui.querySelector('p');
    const stage = el('stage'), space = el('space'), ring = el('ring');
    const brush = ui.querySelector('input');
    const ctx = surface.getContext('2d');
    surface.width = original.width;
    surface.height = original.height;
    let base = original, mode = '', tool = '', comparing = false, busy = false, zoom = 1;
    let current, requestController, result = null;
    const strokes = [];
    function resize() {
      const ratio = Math.min(stage.clientWidth / surface.width, stage.clientHeight / surface.height) * zoom;
      const w = surface.width * ratio, h = surface.height * ratio;
      surface.style.width = w + 'px';
      surface.style.height = h + 'px';
      space.style.width = Math.max(stage.clientWidth, w) + 'px';
      space.style.height = Math.max(stage.clientHeight, h) + 'px';
    }
    function sync() {
      for (const id of ['photo','solid','manual']) {
        el(id).disabled = busy;
        el(id).setAttribute('aria-pressed', String(id === mode));
      }
      for (const id of ['erase','restore']) {
        el(id).disabled = busy || comparing;
        el(id).setAttribute('aria-pressed', String(id === tool && !comparing));
      }
      el('undo').disabled = busy || comparing || !strokes.length;
      el('apply').disabled = busy || comparing || (base === original && !strokes.length);
      el('compare').setAttribute('aria-pressed', String(comparing));
      el('compare').textContent = comparing ? '결과 보기' : '원본 보기';
      el('compare').disabled = busy;
      surface.classList.toggle('pan', !tool || comparing || busy);
      ring.hidden = true;
    }
    function paint(stroke, from, to) {
      const r = stroke.radius;
      ctx.save();
      ctx.beginPath();
      if (!from) ctx.arc(to.x, to.y, r, 0, Math.PI*2);
      else {
        const angle = Math.atan2(to.y-from.y,to.x-from.x);
        ctx.arc(from.x, from.y, r, angle + Math.PI/2, angle + Math.PI*1.5);
        ctx.arc(to.x, to.y, r, angle - Math.PI/2, angle + Math.PI/2);
      }
      ctx.closePath();
      ctx.clip();
      const left = Math.floor(Math.min(from?.x ?? to.x,to.x) - r - 1);
      const top = Math.floor(Math.min(from?.y ?? to.y,to.y) - r - 1);
      const w = Math.ceil(Math.abs((from?.x ?? to.x) - to.x) + 2*r + 3);
      const h = Math.ceil(Math.abs((from?.y ?? to.y) - to.y) + 2*r + 3);
      ctx.clearRect(left,top,w,h);
      if (stroke.restore) ctx.drawImage(original,left,top,w,h,left,top,w,h);
      ctx.restore();
    }
    function redraw() {
      ctx.clearRect(0,0,surface.width,surface.height);
      ctx.drawImage(comparing ? original : base,0,0);
      if (!comparing) for (const stroke of strokes)
        stroke.points.forEach((point,i) => paint(stroke,stroke.points[i-1],point));
      sync();
    }
    function track(event) {
      if (!tool || comparing || busy) return;
      const rect = surface.getBoundingClientRect();
      const scale = surface.width / rect.width;
      ring.hidden = event.pointerType === 'touch' && !current;
      ring.style.cssText = 'left:'+event.clientX+'px;top:'+event.clientY+'px;width:'+brush.value+'px;height:'+brush.value+'px';
      if (!current || current.pointer !== event.pointerId) return;
      const point = { x:(event.clientX-rect.left)*scale, y:(event.clientY-rect.top)*scale };
      const previous = current.points[current.points.length-1];
      current.points.push(point);
      paint(current, previous, point);
    }
    surface.onpointerdown = event => {
      if (event.button !== 0 || current || !tool || comparing || busy) return;
      event.preventDefault();
      surface.setPointerCapture(event.pointerId);
      current = {pointer:event.pointerId, radius:Number(brush.value)*surface.width/surface.getBoundingClientRect().width/2,
        restore:tool==='restore',points:[]};
      strokes.push(current);
      track(event);
      sync();
    };
    surface.onpointermove = track;
    surface.onpointerleave = () => { ring.hidden = true; };
    surface.onlostpointercapture = event => {
      if (current?.pointer === event.pointerId) current=null;
      ring.hidden=true;
    };
    const hint = '지우거나 복원할 곳을 문지르세요. 도구를 한 번 더 누르면 화면을 이동할 수 있어요.';
    async function choose(id) {
      if (busy || current) return;
      if (strokes.length && !window.confirm('방식을 변경하면 브러시 작업이 초기화됩니다. 계속할까요?')) return;
      comparing = false;
      busy = true;
      redraw();
      status.textContent = '사진을 분리하고 있습니다…';
      requestController = new AbortController();
      const timer = setTimeout(() => requestController.abort(),90000);
      try {
        const image = id === 'manual' ? original : await load(await request(id,requestController.signal));
        if (!modal.open) return;
        if (image.width !== surface.width || image.height !== surface.height)
          throw new Error('결과 크기가 달라서 적용하지 못했습니다.');
        base = image;
        mode = id;
        strokes.length = 0;
        tool = id === 'manual' ? 'erase' : '';
        status.textContent = id === 'manual' ? hint : '가장자리를 확인하세요. 사라진 부분은 복원으로 되살릴 수 있어요.';
      } catch (err) {
        status.textContent = err.userMessage || '처리하지 못했습니다. 다른 방식으로 시도해 주세요.';
      } finally {
        clearTimeout(timer);
        busy = false;
        if (modal.open) redraw();
      }
    }
    for (const id of ['photo','solid','manual']) el(id).onclick = () => choose(id);
    for (const id of ['erase','restore']) el(id).onclick = () => {
      if (current) return;
      tool = id === tool ? '' : id;
      if (!mode) mode='manual';
      status.textContent = tool ? hint : '사진을 이동하려면 확대 후 화면을 밀어 주세요.';
      sync();
    };
    el('zoom').onclick = () => {
      zoom = zoom === 4 ? 1 : zoom*2;
      el('zoom').textContent = zoom+'×';
      resize();
      stage.scrollLeft = (stage.scrollWidth-stage.clientWidth)/2;
      stage.scrollTop = (stage.scrollHeight-stage.clientHeight)/2;
    };
    el('undo').onclick = () => { if (!current) { strokes.pop(); redraw(); } };
    el('compare').onclick = () => { if (!current) { comparing = !comparing; redraw(); } };
    el('cancel').onclick = () => modal.close();
    el('apply').onclick = () => {
      if (busy || comparing || current) return;
      const pixels = ctx.getImageData(0,0,surface.width,surface.height).data;
      let visible=false;
      for (let i=3;i<pixels.length;i+=4) if (pixels[i]) {visible=true;break;}
      if (!visible) {status.textContent='남은 부분이 없습니다. 복원할 곳을 선택하세요.';return;}
      const output = surface.toDataURL('image/png');
      if (output.length > 12*1024*1024 || output === 'data:,') {
        status.textContent='결과가 너무 큽니다. 작은 사진으로 시도해 주세요.';return;
      }
      result=output;
      modal.close();
    };
    document.body.append(modal);
    const observer = new ResizeObserver(resize);
    const done = new Promise(resolve => {
      modal.onclose = () => {
        requestController?.abort();
        observer.disconnect();
        modal.remove();
        resolve(result);
      };
    });
    modal.showModal();
    observer.observe(stage);
    resize();
    redraw();
    return done;
  };
})();
