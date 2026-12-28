/* Shared Fabric controls for the storefront, embedded template and order editors. */
(function () {
  'use strict';
  if (window.MbObjectTools) return;
  const textType = obj => /^(i-?text|textbox|text)$/i.test(obj.type);
  const clamp = (x,a,b) => Math.max(a,Math.min(b,x));
  const ownScript = document.currentScript.src;
  let tracer;
  function loadTrace() {
    if (window.MbLaserOutline) return Promise.resolve(window.MbLaserOutline);
    if (!tracer) tracer = new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=new URL('laser-outline.js?v=3',ownScript).href;
      script.onload=()=>window.MbLaserOutline ? resolve(window.MbLaserOutline) : reject();
      script.onerror=reject;
      document.head.appendChild(script);
    }).catch(()=>{tracer=null;throw Error('윤곽선 도구를 불러오지 못했어요. 다시 시도해 주세요.');});
    return tracer;
  }

  // Shape only the saved snapshot. Reading a changing live selection during an
  // asynchronous save would pair the previous text with a later set of outlines.
  function closeMeasure(x,y){
    return Number.isFinite(x)&&Number.isFinite(y)&&x>0&&y>0&&Math.abs(x-y)<=Math.max(.15,y*.005);
  }
  function measureLabel(obj){
    if(!obj||!textType(obj)||/textbox/i.test(obj.type))return null;
    try{return [obj.calcTextWidth(),obj.calcTextHeight()];}catch{return null;}
  }
  function alignLabel(copy,row,measure){
    if(closeMeasure(copy.width,row.width)&&closeMeasure(copy.height,row.height))return;
    // Only accept a padded box if the live text and a newly shaped copy
    // have the same natural metrics. Do not mask a fallback font.
    const natural=measureLabel(copy);
    if(!natural||!Array.isArray(measure)||!natural.every((v,i)=>closeMeasure(v,measure[i]))||
       ![row.width,row.height].every((v,i)=>Number.isFinite(v)&&v>0&&v<1e6&&
         Math.abs(v-natural[i])<=Math.max(8,Number(row.fontSize)*.6)))throw Error('text metrics');
    copy.set({width:row.width,height:row.height});
  }
  function restoreLabelBox(raw,instance){
    if(!raw?.mbPrintGlyph?.natural||!instance||!textType(instance)||raw.text!==instance.text)return;
    try{
      if(window.MbPrintCheck?.printGlyph(raw)){
        alignLabel(instance,raw,raw.mbPrintGlyph.natural);
        instance.setCoords();
      }
    }catch{} // Keep the normal Fabric layout for missing or changed fonts.
  }
  // Center both editable and converted words on the very same oversampled
  // canvas. Leave room for italic strokes and accents outside the text box.
  function traceLabel(engine,copy){
    const pad=copy.fontSize*.38;
    const mult=Math.min(1599/(Math.max(copy.width,copy.height)+2*pad),256/copy.fontSize);
    if(!(mult>0)||mult*copy.fontSize<20)throw Error('문구를 짧게 나눈 뒤 변환해 주세요.');
    const width=Math.ceil((copy.width+2*pad)*mult),height=Math.ceil((copy.height+2*pad)*mult);
    const bitmap=document.createElement('canvas');bitmap.width=width;bitmap.height=height;
    try{
      const ctx=bitmap.getContext('2d',{willReadFrequently:true});
      ctx.setTransform(mult,0,0,mult,width/2,height/2);
      copy.set({originX:'center',originY:'center',left:0,top:0});
      copy.render(ctx);
      return {mask:engine.trace(ctx.getImageData(0,0,width,height).data,width,height,128),width,height,mult};
    }finally{bitmap.width=bitmap.height=0;}
  }
  async function capturePrint(canvas,liveObjects){
    const check=window.MbPrintCheck;
    const rows=(canvas?.objects||[]).filter(o=>textType(o)&&o.visible!==false&&o.opacity!==0&&String(o.text||'').trim());
    if(!rows.length)return 0;
    const measures=new Map();
    if(liveObjects?.length===canvas.objects.length){
      canvas.objects.forEach((row,i)=>{
        const obj=liveObjects[i];
        if(textType(row)&&obj&&obj.text===row.text&&obj.fontFamily===row.fontFamily&&
           closeMeasure(obj.fontSize,row.fontSize)&&closeMeasure(obj.width,row.width)&&closeMeasure(obj.height,row.height))
          measures.set(row,measureLabel(obj));
      });
    }
    for(const o of rows)delete o.mbPrintGlyph;
    let engine;
    try{
      if(!check?.glyphKey)return rows.length;
      [engine]=await Promise.all([loadTrace(),document.fonts.ready]);
    }catch{return rows.length;}
    let skipped=0,total=0;
    const props=['fontFamily','fontSize','fontStyle','fontWeight','lineHeight','textAlign','charSpacing','direction',
      'width','underline','overline','linethrough','splitByGrapheme','deltaY','strokeWidth','strokeUniform'];
    for(const o of rows){
      let copy;
      try{
        if(total>80000||o.skewX||o.skewY||o.shadow||o.path||o.backgroundColor||o.textBackgroundColor||
           (o.stroke&&o.strokeWidth)||Object.keys(o.styles||{}).length||
           ![o.width,o.height,o.fontSize].every(v=>Number.isFinite(v)&&v>0))throw Error();
        const Ctor=/textbox/i.test(o.type)?fabric.Textbox:/i-?text/i.test(o.type)?fabric.IText:fabric.FabricText||fabric.Text;
        const opts={originX:'center',originY:'center',fill:'#000',stroke:null,objectCaching:false};
        for(const k of props)if(o[k]!=null)opts[k]=o[k];
        copy=new Ctor(o.text,opts);
        alignLabel(copy,o,measures.get(o));
        const {mask,width:w,height:h,mult}=traceLabel(engine,copy);
        const g={...mask,v:1,key:check.glyphKey(o),sx:w/mult/o.width,sy:h/mult/o.height};
        if(measures.get(o))g.natural=measures.get(o);
        o.mbPrintGlyph=g;
        check.printGlyph(o);
        total+=g.paths.reduce((n,p)=>n+p.length,0);
      }catch{delete o.mbPrintGlyph;skipped++;}
      finally{copy?.dispose?.();}
    }
    return skipped;
  }

  // Trace the browser's shaped glyphs. This includes local fonts and Korean ligatures.
  async function makePath(obj) {
    const [engine,copy] = await Promise.all([loadTrace(),obj.clone(),document.fonts.ready]);
    alignLabel(copy,obj,measureLabel(obj));
    copy.set({clipPath:null,opacity:1,shadow:null,backgroundColor:'',textBackgroundColor:'',
      fill:'#000000',stroke:null,strokeWidth:0,angle:0,scaleX:1,scaleY:1,flipX:false,flipY:false,objectCaching:false});
    let traced;
    try{traced=traceLabel(engine,copy);}finally{copy.dispose?.();}
    const {mask:{paths,w,h},width,height,mult}=traced;
    if (!paths.length) throw Error('글자 윤곽을 찾지 못했어요.');
    const commands=[];
    for (const loop of paths) {
      loop.forEach(([x,y],i)=>commands.push([i?'L':'M',x,y]));
      commands.push(['Z']);
    }
    const path=new fabric.Path(commands,{
      originX:'center',originY:'center',fill:obj.fill,strokeWidth:0,opacity:obj.opacity,
      flipX:obj.flipX,flipY:obj.flipY,angle:obj.angle,clipPath:obj.clipPath,
      scaleX:obj.scaleX*width/w/mult,scaleY:obj.scaleY*height/h/mult
    });
    const delta=new fabric.Point((path.pathOffset.x-w/2)*width/w/mult,(path.pathOffset.y-h/2)*height/h/mult);
    const center=fabric.util.transformPoint(delta,obj.calcTransformMatrix());
    path.setPositionByOrigin(center,'center','center');
    path.mbUser=true;
    if(obj.mbLayerName)path.mbLayerName=obj.mbLayerName;
    path.mbTextSource=sourceFor(obj,path,delta);
    if(!hasSource(path))throw Error('missing source');
    for (const k of ['mbFoil','mbFoilOriginalFill','mbFoilOriginalStroke','mbLaserSettings','mbLaserStyle','mbLaserThreshold','mbWorkZoneId']) {
      if(obj[k]!=null)path[k]=obj[k];
    }
    return path;
  }

  // A small, inert record travels with the path through history and saves.
  // No additional Fabric objects or external resource URLs are deserialized.
  function sourceFor(obj,path,delta){
    return {v:1,boxAligned:true,text:obj.text,fontFamily:obj.fontFamily,fontSize:obj.fontSize,
      fontWeight:obj.fontWeight,fontStyle:obj.fontStyle,lineHeight:obj.lineHeight,
      charSpacing:obj.charSpacing,textAlign:obj.textAlign,direction:obj.direction,
      underline:!!obj.underline,linethrough:!!obj.linethrough,overline:!!obj.overline,
      textbox:obj.type==='textbox',width:obj.width,height:obj.height,strokeWidth:obj.strokeWidth,
      precise:!!obj.mbPrecision,naturalWidth:obj.calcTextWidth?.()||obj.width,
      baseScaleX:path.scaleX,baseScaleY:path.scaleY,
      ux:obj.scaleX/path.scaleX,uy:obj.scaleY/path.scaleY,
      dx:delta.x*obj.scaleX/path.scaleX,dy:delta.y*obj.scaleY/path.scaleY};
  }
  function hasSource(o){
    const s=o.mbTextSource;
    return s && s.v===1 && typeof s.text==='string' && s.text.length<=50000 &&
      typeof s.fontFamily==='string' && [s.ux,s.uy,s.width,s.fontSize,s.lineHeight].every(n=>Number.isFinite(n)&&n>0&&n<1e6) &&
      [s.dx,s.dy,s.charSpacing,s.strokeWidth].every(n=>Number.isFinite(n)&&Math.abs(n)<1e6);
  }
  async function restoreText(obj,hooks) {
    const s=obj.mbTextSource;
    if(hooks.font)await hooks.font(s.fontFamily);
    // Fabric serializes transforms to four decimals. Do not compound that rounding on each restore.
    const axis=(current,base)=>Number.isFinite(base)&&base>0&&+base.toFixed(4)===current?base:current;
    const sx=axis(obj.scaleX,s.baseScaleX),sy=axis(obj.scaleY,s.baseScaleY);
    const size=s.fontSize*sy*s.uy;
    const options={fontFamily:s.fontFamily,fontSize:size,fontWeight:s.fontWeight,
      fontStyle:s.fontStyle,lineHeight:s.lineHeight,textAlign:s.textAlign,charSpacing:s.charSpacing,
      underline:!!s.underline,overline:!!s.overline,linethrough:!!s.linethrough,direction:s.direction,
      fill:obj.fill,strokeWidth:s.strokeWidth,angle:obj.angle,flipX:obj.flipX,flipY:obj.flipY,
      scaleX:sx*s.ux/(sy*s.uy),scaleY:1,opacity:obj.opacity,clipPath:obj.clipPath,
      originX:'left',originY:'top'};
    if(s.textbox)options.width=s.width*size/s.fontSize;
    const text=new (s.textbox?fabric.Textbox:fabric.IText)(s.text,options);
    text.mbUser=true;
    text.mbPrecision=s.precise===true||(s.precise==null&&Math.abs(text.width-s.width*size/s.fontSize)<.5);
    let dx=s.dx,dy=s.dy;
    if(s.precise===false&&s.height>0&&s.height<1e6){
      // Older paths were traced from a clone after Fabric had dropped the
      // extra selection padding. Compensate in local coordinates before rotation.
      const before=text._getLineLeftOffset?.(0)||0;
      const naturalWidth=text.width,naturalHeight=text.height;
      text.set({width:s.width*size/s.fontSize,height:s.height*size/s.fontSize});
      if(!s.boxAligned&&!s.textbox&&s.naturalWidth>0&&size>0){
        const offsetX=(text.width-naturalWidth)/2+before-(text._getLineLeftOffset?.(0)||0);
        const offsetY=(text.height-naturalHeight)/2;
        if([offsetX,offsetY].every(v=>Number.isFinite(v)&&Math.abs(v)<=Math.max(4,size*.3))){
          dx-=offsetX*s.fontSize/size*s.ux;
          dy-=offsetY*s.fontSize/size*s.uy;
        }
      }
    }
    for(const key of ['mbLayerName','mbFoil','mbFoilOriginalFill','mbFoilOriginalStroke','mbLaserSettings','mbLaserStyle','mbLaserThreshold','mbWorkZoneId']){
      if(obj[key]!=null)text[key]=obj[key];
    }
    const center=fabric.util.transformPoint(new fabric.Point(-dx*sx/obj.scaleX,-dy*sy/obj.scaleY),obj.calcTransformMatrix());
    text.setPositionByOrigin(center,'center','center');
    return text;
  }

  // Compare a new, user-entered label with a path. Never infer personal text from vector shapes.
  function fitLabel(obj,value,family){
    const source=hasSource(obj)?obj.mbTextSource:null;
    const text=new fabric.IText(value,{
      fontFamily:family,fontSize:100,fontWeight:source?.fontWeight||'normal',
      fontStyle:source?.fontStyle||'normal',charSpacing:source?.charSpacing||0,
      textAlign:source?.textAlign||'center',lineHeight:source?.lineHeight||1.16,
      underline:!!source?.underline,linethrough:!!source?.linethrough,overline:!!source?.overline,
      fill:typeof obj.fill==='string'?obj.fill:'#182238',strokeWidth:0,
      angle:obj.angle,flipX:obj.flipX,flipY:obj.flipY,opacity:obj.opacity,
      originX:'left',originY:'top'
    });
    const width=obj.width*obj.scaleX,height=obj.height*obj.scaleY;
    // Fit by width unless an unusually narrow label would exceed the original height.
    const size=100*Math.min(width/text.width,1.55*height/text.height);
    if(!Number.isFinite(size)||size<.5||size>4096)throw Error();
    text.set('fontSize',size);
    text.initDimensions();
    text.setPositionByOrigin(obj.getCenterPoint(),'center','center');
    text.setCoords();
    text.mbPrecision=true;
    text.mbUser=true;
    for(const key of ['mbLayerName','mbFoil','mbFoilOriginalFill','mbFoilOriginalStroke','mbLaserSettings','mbLaserStyle','mbLaserThreshold','mbWorkZoneId']){
      if(obj[key]!=null)text[key]=obj[key];
    }
    return text;
  }

  async function compareLabel(obj,panel,reason){
    const path=await obj.clone();
    path.set({fill:'#1e293b',stroke:null,opacity:1,clipPath:null,shadow:null,objectCaching:false});
    path.setCoords();
    const modal=document.createElement('dialog');
    modal.className='mb-object-tools';
    modal.setAttribute('aria-label','윤곽선과 문자 비교');
    modal.style.cssText='position:fixed;inset:0;margin:auto;width:min(480px,94vw);max-width:94vw;max-height:94dvh;box-sizing:border-box;border:0;border-radius:18px;background:#fff;padding:0;box-shadow:0 20px 70px #12224240;';
    const host=document.createElement('div');
    modal.append(host);
    const ui=host.attachShadow({mode:'open'});
    ui.innerHTML=`<style>
      *{box-sizing:border-box}
      article{padding:20px;display:grid;gap:12px;font:14px/1.5 system-ui,sans-serif;letter-spacing:-.02em;color:#20283a;text-align:left}
      strong{font-size:19px}
      p{margin:0;color:#596377;font-size:13px;word-break:keep-all}
      button,textarea,select{font:inherit;letter-spacing:inherit;border:1px solid #dfe4eb;border-radius:9px;
        color:inherit;min-height:40px;padding:8px 10px;background:white;width:100%;min-width:0}
      button{cursor:pointer;font-weight:600;font-size:13px;white-space:nowrap;padding:7px}
      button:hover{border-color:#97a6bc}
      button:disabled{opacity:.5;cursor:default}
      label{display:grid;gap:5px;font-size:13px;font-weight:600;min-width:0}
      textarea{font-size:16px;resize:vertical;max-height:130px}
      canvas{display:block;width:100%;height:auto;border-radius:10px;background:#f5f7fa}
      nav,footer{display:flex;gap:6px}
      button[aria-pressed=true]{color:#2253b7;background:#edf3ff;border-color:#bbcef5}
      #apply{background:#20283a;color:white;border:0}
      @media(max-width:390px){article{padding:14px;gap:9px}}
    </style><article>
      <strong>윤곽선과 문자 비교</strong>
      <p id="reason"></p>
      <canvas width="900" height="340" aria-label="원본은 검정, 새 문자는 파랑으로 표시합니다"></canvas>
      <nav><button id="both">겹쳐 보기</button><button id="original">원본</button><button id="new">새 문자</button></nav>
      <label>문구<textarea maxlength="500" rows="2" placeholder="그림에 보이는 문구를 입력하세요"></textarea></label>
      <label>대체 글꼴<select></select></label>
      <p role="status"></p>
      <p>적용하면 원본은 숨긴 레이어로 남아요. 인쇄 전에 문구와 크기를 확인해 주세요.</p>
      <footer><button id="cancel">원본 유지</button><button id="apply" disabled>문자로 적용</button></footer>
    </article>`;
    const id=k=>ui.getElementById(k);
    id('reason').textContent=reason;
    const preview=ui.querySelector('canvas'),ctx=preview.getContext('2d');
    const input=ui.querySelector('textarea'),select=ui.querySelector('select'),info=ui.querySelector('[role=status]');
    input.value=hasSource(obj)?obj.mbTextSource.text:'';
    const choices=[{name:'기본 글꼴',font_family:'Malgun Gothic, sans-serif'},
      {name:'시스템 고딕',font_family:'sans-serif'}, {name:'시스템 명조',font_family:'serif'},...panel.fontChoices()];
    for(const f of choices){
      if(!f.font_family)continue;
      select.add(new Option(f.name||f.font_family,f.font_family));
    }
    let view='both',candidate=null,timer,version=0;
    function paint(){
      const rect=path.getBoundingRect();
      const other=candidate?candidate.getBoundingRect():rect;
      const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
      const scale=Math.min(824/Math.max(rect.width,other.width,1),290/Math.max(rect.height,other.height,1));
      ctx.clearRect(0,0,900,340);
      ctx.save();ctx.translate(450,170);ctx.scale(scale,scale);ctx.translate(-cx,-cy);
      if(view!=='new')path.render(ctx);
      if(view!=='original'&&candidate){
        const {fill,opacity}=candidate;
        candidate.set({fill:'#2863ef',opacity:view==='both' ? .62 : 1,objectCaching:false});
        candidate.render(ctx);
        candidate.set({fill,opacity,objectCaching:true});
      }
      ctx.restore();
      for(const key of ['both','original','new'])id(key).setAttribute('aria-pressed',String(key===view));
    }
    for(const key of ['both','original','new'])id(key).onclick=()=>{view=key;paint()};
    function refresh(){
      const seq=++version,value=input.value,family=select.value;
      clearTimeout(timer);
      candidate=null;
      id('apply').disabled=true;
      paint();
      if(!value.trim()||value.length>500){
        info.textContent='500자 이내로 입력하세요.';return;
      }
      info.textContent='글꼴 확인 중…';
      timer=setTimeout(async()=>{
        try{
          if(!await panel.fontReady(family,value))throw Error();
          if(seq!==version||!modal.open)return;
          window.fabric?.cache?.clearFontCache?.(family);
          candidate=fitLabel(obj,value,family);
          paint();
          info.textContent='검정은 원본, 파랑은 새 문자예요. 적용 시 기존 색상을 사용해요.';
          id('apply').disabled=false;
        }catch(e){
          if(seq===version)info.textContent='문구 길이와 글꼴을 확인하거나 다른 글꼴을 선택하세요.';
        }
      },160);
    }
    input.oninput=select.onchange=refresh;
    id('cancel').onclick=()=>modal.close();
    id('apply').onclick=()=>{if(candidate)modal.close('apply')};
    return new Promise(resolve=>{
      modal.onclose=()=>{
        clearTimeout(timer);version++;
        modal.remove();
        if(modal.returnValue==='apply'&&candidate){
          candidate.clipPath=obj.clipPath;
          resolve(candidate);
        }else resolve(null);
      };
      document.body.appendChild(modal);
      modal.showModal();
      refresh();
    });
  }

  function pickColor(obj){
    return new Promise(resolve=>{
      const dialog=document.createElement('dialog');
      dialog.className='mb-object-tools';
      dialog.setAttribute('aria-label','도형 색상');
      dialog.style.cssText='position:fixed;inset:0;margin:auto;padding:20px;border:1px solid #e4e6eb;border-radius:16px;background:#fff;color:#1e2028;font:14px/1.5 system-ui;box-shadow:0 10px 42px #11182726;width:min(320px,92vw);box-sizing:border-box;text-align:left';
      dialog.innerHTML=`<strong style="font-size:17px">도형 색상</strong>
        <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:16px 0"></div>
        <div style="display:flex;gap:10px"><input type="color" aria-label="색상 선택" style="padding:0;border:0;width:52px;height:40px;cursor:pointer">
        <input aria-label="색상 코드" maxlength="7" style="font:15px monospace;width:100%;border:1px solid #dde0e6;border-radius:8px;padding:0 10px;box-sizing:border-box"></div>
        <div style="display:flex;gap:8px;margin-top:18px"><button type="button">취소</button><button type="button">적용</button></div>`;
      const [color,hex]=dialog.querySelectorAll('input');
      const [cancel,apply]=dialog.querySelectorAll('button');
      const swatches=dialog.querySelector('div');
      function set(value){
        value=value.toUpperCase();
        color.value=value;
        hex.value=value;
        apply.disabled=false;
        for(const b of swatches.children)b.style.outline=b.title===value?'2px solid #17191e':'none';
      }
      for(const shade of ['#111827','#64748B','#FFFFFF','#E11D48','#F97316','#FACC15','#16A34A','#0D9488','#0284C7','#2563EB','#7C3AED','#DB2777']){
        const b=document.createElement('button');
        b.type='button';b.title=shade;b.setAttribute('aria-label',shade);
        b.style.cssText='cursor:pointer;min-width:0;width:100%;height:34px;border:1px solid #0001;border-radius:9px;outline-offset:2px;background:'+shade;
        b.onclick=()=>set(shade);
        swatches.appendChild(b);
      }
      [cancel,apply].forEach((b,i)=>b.style.cssText='cursor:pointer;flex:1;padding:11px 0;border:0;border-radius:9px;font:600 14px system-ui;'+(i?'background:#20242c;color:white':'background:#f0f2f5;color:#252730'));
      set('#'+new fabric.Color(obj.fill).toHex());
      color.oninput=()=>set(color.value);
      hex.oninput=()=>{
        const value=hex.value.trim().replace(/^#/,'');
        apply.disabled=!/^[0-9a-f]{6}$/i.test(value);
        if(!apply.disabled)set('#'+value);
      };
      cancel.onclick=()=>dialog.close();
      apply.onclick=()=>dialog.close(color.value);
      dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue)};
      document.body.appendChild(dialog);dialog.showModal();
    });
  }

  window.MbObjectTools = function(canvas, hooks={}) {
    if(canvas.mbQuickTools)return;
    const host=document.createElement('div');
    host.className='mb-object-tools';
    host.style.cssText='position:fixed;display:none;z-index:2147483645;line-height:1;user-select:none;';
    const root=host.attachShadow({mode:'open'});
    root.innerHTML=`<style>
    *{box-sizing:border-box}
    div{display:flex;align-items:center;border:1px solid #e3e5e9;border-radius:13px;background:#fff;padding:4px;gap:2px;box-shadow:0 4px 18px #10182b22,0 1px 3px #10182b0c}
    button{display:inline-flex;gap:5px;justify-content:center;align-items:center;padding:0 10px;height:34px;font:600 13px/1 system-ui,sans-serif;letter-spacing:-.03em;font-variant-numeric:tabular-nums;border:none;border-radius:9px;color:#1d2430;background:white;cursor:pointer;white-space:nowrap;touch-action:manipulation}
    button:hover,button:focus-visible{background:#eef1f6}button:active{background:#dae0eb}
    button:disabled{opacity:.45;cursor:default}button[hidden]{display:none}
    button:last-child:not(.action):not(.ink):not([hidden]){display:flex}button.action{margin-left:4px;background:#20242c;color:white;font-size:12px}
    button.action:hover{background:#393f4d}
    svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
    button.ink{padding:0 6px}
    .ink i{display:block;width:19px;height:19px;border-radius:50%;box-shadow:inset 0 0 0 1px #0002,0 0 0 2px white,0 0 0 3px #d2d5dc}
    @media(max-width:420px){button{padding:0 4px;gap:3px;font-size:12px}button.action{font-size:11px}}
    @media(pointer:coarse){button{height:39px}}
    @media(max-width:380px){button[aria-label^="10%"]{font-size:0;gap:0;width:34px}button.action svg{display:none}}
    </style><div role="group" aria-label="선택 개체 편집">
      <button type="button" title="10% 축소" aria-label="10% 축소"><svg viewBox="0 0 16 16"><path d="M2 8h12"/></svg>10%</button>
      <button type="button" title="10% 확대" aria-label="10% 확대"><svg viewBox="0 0 16 16"><path d="M2 8h12M8 2v12"/></svg>10%</button>
      <button class="action" type="button" title="OUTLINE · 글자를 벡터 도형으로 변환" aria-label="윤곽선 만들기"><svg viewBox="0 0 16 16"><path d="M2 14 7 2h2l5 12h-3l-1-3H6l-1 3ZM7 8h2L8 5Z" stroke-width="1.2"/></svg>윤곽선 만들기</button>
      <button type="button" hidden class="ink" title="도형 색상" aria-label="도형 색상"><i></i></button>
      <button type="button" hidden class="action" title="텍스트로 되돌리기" aria-label="텍스트로 되돌리기">텍스트로 되돌리기</button>
    </div>`;
    const buttons=root.querySelectorAll('button'), outline=buttons[2], ink=buttons[3], restore=buttons[4];
    const quality=document.createElement('button');
    quality.type='button';
    quality.hidden=true;
    quality.style.cssText='margin:4px auto 0;height:26px;box-shadow:0 2px 6px #10182b18;font-size:12px';
    quality.onclick=()=>{if(current)canvas.mbPanel.open('quality',current)};
    root.appendChild(quality);
    const element=canvas.upperCanvasEl;
    // Touch editing uses an ordinary textarea. Focus it during the user's tap
    // so iOS can open its keyboard without waiting for a Fabric render.
    const edit=document.createElement('button');
    edit.type='button';
    edit.textContent='글자 편집';
    edit.style.cssText='background:#2454d8;color:white;padding-inline:10px;font-size:13px';
    edit.setAttribute('aria-haspopup','dialog');
    edit.hidden=true;
    outline.parentElement.prepend(edit);
    let writing=null,contact=null,lastTap=null;
    function writable(o){
      return !!(o && textType(o) && o.visible!==false && !o.mbTransfer && !o.mbSignature &&
        !o.mbLayerLocked && !o.mbGuide && !o.mbBackgroundImage && (o.selectable!==false||o.isEditing) &&
        o.evented!==false && (!hooks.allow || hooks.allow(o)));
    }
    function editText(o){
      if(busy||writing||!writable(o)||o!==canvas.getActiveObject()||!element.isConnected)return;
      if(o.isEditing)o.exitEditing();
      const dlg=document.createElement('dialog');
      dlg.className='mb-object-tools';
      dlg.setAttribute('aria-label','글자 편집');
      dlg.style.cssText='position:fixed;inset:0;margin:auto;width:min(410px,92vw);max-width:92vw;max-height:92vh;max-height:92dvh;border:0;border-radius:18px;padding:0;background:#fff;color:#192333;box-shadow:0 12px 60px #10182b40;box-sizing:border-box;overflow:auto';
      const shell=document.createElement('div');
      dlg.append(shell);
      const ui=shell.attachShadow({mode:'open'});
      ui.innerHTML=`<style>
        *{box-sizing:border-box;font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
        section{display:grid;gap:14px;padding:20px;text-align:left;letter-spacing:-.02em}
        label{font-size:18px;font-weight:700;color:#192333}
        textarea{width:100%;padding:12px;border:1px solid #b7c2d2;border-radius:10px;font-size:18px;line-height:1.5;resize:vertical;color:#171b24;background:#fff;min-height:70px;max-height:30vh;user-select:text;-webkit-user-select:text}
        textarea:focus{outline:2px solid #2454d8;outline-offset:1px}
        footer{display:flex;gap:8px}
        button{flex:1;cursor:pointer;min-height:44px;border:none;border-radius:10px;background:#edf0f6;color:#243049;font-weight:650;font-size:16px;touch-action:manipulation}
        button:last-child{background:#2454d8;color:#fff;flex:1.5}
        button:disabled{opacity:.46}
        @media(max-height:440px){section{padding:12px;gap:9px}textarea{height:76px}}
      </style><section><label for="copy">글자 편집</label>
      <textarea id="copy" rows="3" placeholder="문구를 입력하세요" autofocus></textarea>
      <footer><button type="button">취소</button><button type="button">적용</button></footer></section>`;
      const field=ui.querySelector('textarea'),[cancel,apply]=ui.querySelectorAll('button');
      const initial=String(o.text||'');
      field.value=initial==='텍스트 입력'?'':initial;
      function check(){apply.disabled=!field.value.trim()}
      field.addEventListener('input',check);
      check();
      function place(){
        const vv=window.visualViewport;
        if(!vv||!dlg.open)return;
        dlg.style.maxHeight=Math.max(120,vv.height-16)+'px';
        dlg.style.margin='0 auto';
        dlg.style.top=Math.max(4,vv.offsetTop+(vv.height-dlg.offsetHeight)/2)+'px';
        dlg.style.bottom='auto';
      }
      const vv=window.visualViewport;
      function dispose(){
        vv?.removeEventListener('resize',place);
        vv?.removeEventListener('scroll',place);
        dlg.remove();
        if(writing===dlg)writing=null;
        if(element.isConnected)schedule();
      }
      dlg.addEventListener('close',dispose,{once:true});
      cancel.onclick=()=>dlg.close();
      apply.onclick=()=>{
        const value=field.value;
        if(!value.trim())return;
        if(o!==canvas.getActiveObject()||!canvas.getObjects().includes(o)||!writable(o)){dlg.close();return}
        if(value!==initial){
          hooks.before?.();
          const center=o.getCenterPoint();
          o.set('text',value);
          delete o.mbPrintGlyph;
          o.initDimensions?.();
          o.setPositionByOrigin(center,'center','center');
          o.setCoords();
          o.fire('changed',{target:o});
          canvas.fire('text:changed',{target:o});
          changed(o);
        }
        dlg.close();
      };
      field.onkeydown=e=>{
        if(!e.isComposing && e.key==='Enter'&&(e.ctrlKey||e.metaKey)){
          e.preventDefault();apply.click();
        }
      };
      writing=dlg;
      document.body.append(dlg);
      dlg.showModal();
      vv?.addEventListener('resize',place);
      vv?.addEventListener('scroll',place);
      place();
      field.focus({preventScroll:true});
      field.select();
    }
    edit.onclick=()=>editText(current);
    function cancelTap(){contact=lastTap=null}
    function beginTap(e){
      if(e.touches.length!==1||writing||busy)return cancelTap();
      const p=e.touches[0];
      const active=canvas.getActiveObject();
      const target=active?.isEditing && active.containsPoint(canvas.getScenePoint(e)) ? active : canvas.findTarget(e);
      if(!writable(target))return cancelTap();
      contact={target,x:p.clientX,y:p.clientY,id:p.identifier,at:performance.now()};
    }
    function moveTap(e){
      const p=e.touches[0];
      if(contact && (e.touches.length!==1 || p.identifier!==contact.id ||
        Math.hypot(p.clientX-contact.x,p.clientY-contact.y)>10))cancelTap();
    }
    function endTap(e){
      const hit=contact,p=e.changedTouches[0],now=performance.now();
      contact=null;
      if(!hit||e.touches.length||!p||p.identifier!==hit.id||now-hit.at>450||
         Math.hypot(p.clientX-hit.x,p.clientY-hit.y)>10)return cancelTap();
      if(lastTap&&lastTap.target===hit.target&&now-lastTap.at<=480&&
        Math.hypot(lastTap.x-hit.x,lastTap.y-hit.y)<28&&canvas.getActiveObject()===hit.target){
        cancelTap();
        if(e.cancelable)e.preventDefault();
        editText(hit.target);
      }else lastTap={...hit,at:now};
    }
    const touchEvents=[['touchstart',beginTap],['touchmove',moveTap],['touchcancel',cancelTap],['touchend',endTap]];
    for(const [event,fn] of touchEvents)element.addEventListener(event,fn,{capture:true,passive:event!=='touchend'});
    function removeEditing(){
      for(const [event,fn] of touchEvents)element.removeEventListener(event,fn,true);
      if(writing)writing.close();
      cancelTap();
    }

    document.body.appendChild(host);
    let frame=0,busy=false,current=null;
    function hide(){host.style.display='none';current=null}
    function update(){
      frame=0;
      const obj=canvas.getActiveObject();
      if(!obj || obj.isEditing || !element.isConnected || !element.clientWidth || obj.selectable===false ||
         obj.visible===false || obj.mbGuide || obj.mbSignature || obj.mbTransfer || obj.mbBackgroundImage ||
         obj.lockScalingX || obj.lockScalingY || obj.type==='activeselection' ||
         (hooks.allow && !hooks.allow(obj))) return hide();
      const r=element.getBoundingClientRect();
      const coords=obj.getCoords().map(p=>fabric.util.transformPoint(p,canvas.viewportTransform));
      const xs=coords.map(p=>r.left+p.x*r.width/canvas.width);
      const ys=coords.map(p=>r.top+p.y*r.height/canvas.height);
      const top=Math.min(...ys),bottom=Math.max(...ys);
      if(bottom<0||top>innerHeight||Math.max(...xs)<0||Math.min(...xs)>innerWidth)return hide();
      current=obj;
      edit.hidden=!writable(obj);
      outline.hidden=!textType(obj) || (hooks.allowOutline && !hooks.allowOutline(obj));
      const path=obj.type==='path' && Array.isArray(obj.path);
      restore.hidden=!path || (hooks.canRestore && !hooks.canRestore(obj)) ||
        (!hasSource(obj) && (!canvas.mbPanel?.canSubstitute() || typeof obj.fill!=='string'));
      const reverseLabel=hasSource(obj)?'텍스트로 되돌리기':'문자 직접 입력';
      if(restore.textContent!==reverseLabel){
        restore.textContent=restore.title=reverseLabel;
        restore.setAttribute('aria-label',reverseLabel);
      }
      ink.hidden=!path || !!obj.mbFoil || (hooks.color && !hooks.color(obj));
      if(!ink.hidden)ink.firstChild.style.backgroundColor=obj.fill;
      const info=canvas.mbPanel?.report(obj);
      const count=info?.issues.length;
      quality.hidden=!info||(!count&&info.dpi==null);
      if(!quality.hidden){
        const title=[info.dpi!=null?info.dpi+' dpi':'',count?'인쇄 확인 '+count+'건':''].filter(Boolean).join(' · ');
        if(title!==quality.textContent)quality.textContent=title;
        quality.style.color=count?'#9c410e':'#28554c';
        quality.style.background=count?'#fff3dd':'#eef9f5';
        quality.title=info.issues.map(i=>i.message).join(' / ')||'인쇄 검사';
      }
      host.style.display='block';
      const w=host.offsetWidth,h=host.offsetHeight;
      const left=(Math.min(...xs)+Math.max(...xs)-w)/2;
      const inset=innerWidth<540&&w+110<=innerWidth ? 55 : 6;
      const safeTop=hooks.top ? hooks.top() : 8;
      const above=top-h-55,below=bottom+18;
      const y=above>=safeTop ? above : below+h<innerHeight-6 ? below : safeTop;
      host.style.left=Math.round(clamp(left,inset,innerWidth-w-inset))+'px';
      host.style.top=Math.round(clamp(y,6,innerHeight-h-6))+'px';
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(update)}
    const events=['after:render','selection:created','selection:updated','selection:cleared','text:editing:entered','text:editing:exited'];
    events.forEach(name=>canvas.on(name,schedule));
    window.addEventListener('resize',schedule);
    window.addEventListener('scroll',schedule,true);
    canvas.mbQuickTools={hide,schedule,editText,dispose(){
      removeEditing();
      window.removeEventListener('scroll',schedule,true);
      window.removeEventListener('resize',schedule);
      events.forEach(name=>canvas.off(name,schedule));
      cancelAnimationFrame(frame);host.remove();
    }};
    const tell=hooks.tell||window.alert.bind(window);
    function changed(obj) {
      obj.setCoords();
      canvas.fire('object:modified',{target:obj});
      canvas.requestRenderAll();
      if(hooks.after)hooks.after(obj);
      schedule();
    }
    function scale(factor) {
      const obj=current;
      if(!obj||busy||obj!==canvas.getActiveObject())return;
      const center=obj.getCenterPoint();
      if(Math.max(obj.getScaledWidth(),obj.getScaledHeight())*factor>8*Math.max(canvas.width,canvas.height) ||
        Math.max(obj.getScaledWidth(),obj.getScaledHeight())*factor<1)return;
      if(hooks.before)hooks.before();
      obj.set({scaleX:obj.scaleX*factor,scaleY:obj.scaleY*factor});
      if(hooks.resize)hooks.resize(obj);
      obj.setPositionByOrigin(center,'center','center');
      changed(obj);
    }
    host.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')e.preventDefault();e.stopPropagation()});
    host.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation()});
    host.addEventListener('click',e=>e.stopPropagation());
    buttons[0].onclick=()=>scale(.9);
    buttons[1].onclick=()=>scale(1.1);
    function confirmOutline(){
      return new Promise(resolve=>{
        const dialog=document.createElement('dialog');
        dialog.style.cssText='position:fixed;inset:0;margin:auto;max-width:min(340px,90vw);box-sizing:border-box;border:1px solid #e4e6eb;background:white;color:#24262c;border-radius:16px;padding:22px;text-align:left;font:14px/1.6 system-ui;box-shadow:0 12px 48px #12152a33;word-break:keep-all';
        dialog.innerHTML='<strong style="font-size:17px">문자를 도형으로 바꿀까요?</strong><p style="margin:10px 0 20px">변환한 도형은 글꼴 없이도 모양이 유지돼요. 원문과 글꼴 정보도 저장되며, 나중에 문자로 복원할 수 있어요.</p><div style="display:flex;gap:8px"><button type="button">취소</button><button type="button">도형으로 변환</button></div>';
        dialog.querySelectorAll('button').forEach((button,i)=>{
          button.style.cssText='cursor:pointer;border:0;border-radius:9px;padding:12px 4px;flex:1;font:600 14px system-ui;'+(i?'background:#20242c;color:white':'background:#f0f2f5;color:#252730');
          button.onclick=()=>dialog.close(i?'yes':'no');
        });
        dialog.className='mb-object-tools';
        dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='yes')};
        document.body.appendChild(dialog);
        dialog.showModal();
      });
    }
    ink.onclick=async()=>{
      const obj=current;
      if(!obj||busy||obj.mbFoil||obj!==canvas.getActiveObject())return;
      const fill=await pickColor(obj);
      if(!fill||fill===obj.fill||canvas.getActiveObject()!==obj||obj.mbFoil)return;
      if(hooks.before)hooks.before();
      obj.set('fill',fill);
      changed(obj);
    };
    restore.onclick=()=>convert(true);
    outline.onclick=()=>convert(false);
    async function convert(reverse){
      const obj=current;
      if(!obj||busy||obj!==canvas.getActiveObject())return;
      if(reverse){
        if(obj.type!=='path'||(hooks.canRestore&&!hooks.canRestore(obj)))return;
      } else {
        if(!textType(obj))return;
        if(!obj.text.trim() || obj.text==='텍스트 입력')return tell('먼저 인쇄할 문구를 입력해 주세요.');
        if(obj.stroke&&obj.strokeWidth || obj.skewX || obj.skewY || typeof obj.fill!=='string' ||
          Object.values(obj.styles||{}).some(row=>Object.keys(row).length))
          return tell('단일 색상의 일반 문자만 변환할 수 있어요.');
        if(!await confirmOutline() || canvas.getActiveObject()!==obj)return;
      }
      busy=true;
      buttons.forEach(b=>b.disabled=true);
      const initial=JSON.stringify(obj.toObject(['mbFoil']));
      try {
        const panel=canvas.mbPanel;
        let path,keepOriginal=false;
        if(reverse){
          if(!panel?.fontReady)return tell('글꼴 검사 도구를 불러오지 못했습니다. 원본은 유지됩니다.');
          const saved=hasSource(obj)&&obj.mbTextSource;
          let reason='원문 정보가 없는 도형이에요. 문구를 직접 입력하고 원본과 비교하세요.';
          if(saved){
            if(await panel.fontReady(saved.fontFamily,saved.text)){
              path=await restoreText(obj,hooks);
              const width=(saved.naturalWidth||saved.width)*path.fontSize/saved.fontSize;
              const measured=path.calcTextWidth?.()||path.width;
              if(!saved.textbox&&Math.abs(measured-width)>Math.max(.4,width*.02)){
                reason='현재 글꼴로 복원하면 글자 폭이 달라져요. 원본과 비교해 주세요.';
                path=null;
              }
            }else reason='원래 글꼴을 찾지 못했어요. 다른 글꼴로 비교하거나 원본을 유지하세요. ('+saved.fontFamily.slice(0,90)+')';
          }
          if(!path){
            if(!panel.canSubstitute())return tell('이 상품은 대체 글꼴을 사용할 수 없어 원본을 유지합니다.');
            if(canvas.getActiveObject()!==obj||!element.isConnected)return;
            path=await compareLabel(obj,panel,reason);
            if(!path)return;
            keepOriginal=true;
          }
        }else{
          if(panel?.fontReady&&!await panel.fontReady(obj.fontFamily,obj.text))
            return tell('글꼴을 불러오지 못했어요. 인쇄 검사에서 다른 글꼴을 선택해 주세요.');
          path=await makePath(obj);
        }
        if(canvas.getActiveObject()!==obj||!element.isConnected||!element.clientWidth||
          initial!==JSON.stringify(obj.toObject(['mbFoil'])))return;
        const index=canvas.getObjects().indexOf(obj);
        if(index<0)return;
        if(hooks.prepare)hooks.prepare(path);
        if(hooks.before)hooks.before();
        canvas.discardActiveObject();
        if(keepOriginal){
          obj.set({visible:false,mbLayerName:('원본 윤곽선 · '+(obj.mbLayerName||'비교용')).slice(0,40)});
        }
        if(hooks.replace)hooks.replace(obj,path,index,keepOriginal);
        else {canvas.insertAt(index,path);if(!keepOriginal)canvas.remove(obj);}
        canvas.setActiveObject(path);
        changed(path);
      } catch(e){tell(reverse?'원문을 복원할 수 없어요. 기존 도형은 그대로 유지됩니다.':'윤곽선을 만들지 못했어요. 문구와 글꼴을 확인해 주세요.');}
      finally {busy=false;buttons.forEach(b=>b.disabled=false);schedule()}
    };
    schedule();
  };
  window.MbObjectTools.restoreLabelBox=restoreLabelBox;
  window.MbObjectTools.capturePrint=capturePrint;
})();
