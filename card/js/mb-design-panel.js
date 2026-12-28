/* Direct canvas integration shared by storefront, embedded and order editors. */
(function(){
  'use strict';
  if(window.MbDesignPanel)return;
  const check=window.MbPrintCheck;
  const panelSrc=document.currentScript.src;
  const isText=o=>/^(i-?text|text|textbox)$/i.test(o.type);
  const isImage=o=>String(o.type).toLowerCase()==='image';
  const make=(tag,cls,value)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(value!=null)el.textContent=value;
    return el;
  };
  const button=(label,fn,cls='')=>{
    const b=make('button',cls,label);
    b.type='button';
    b.onclick=fn;
    return b;
  };
  const fmt=v=>String(+Number(v).toFixed(2));
  const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  const icon={
    layers:'<path d="m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
    lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/>',
    unlock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0M12 15v2"/>',
    eye:'<path d="M2 12Q12-3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    hide:'<path d="M2 12Q12-3 22 12Q12 27 2 12ZM3 3l18 18"/>',
    close:'<path d="m6 6 12 12M18 6 6 18"/>',
    up:'<path d="m5 13 7-7 7 7M12 7v13"/>',
    down:'<path d="m5 11 7 7 7-7M12 4v13"/>',
    copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V3H3v12h2"/>'
  };
  const svg=name=>'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icon[name]+'</svg>';
  function action(name,label,fn){
    const b=button('',fn,'icon');
    b.innerHTML=svg(name);
    b.title=label;b.setAttribute('aria-label',label);
    return b;
  }
  function enforce(o){
    if(o.mbLayerLocked){
      o.set({selectable:false,evented:false,hasControls:false});
    }
  }
  window.MbDesignPanel=function(canvas,options){
    if(!check||canvas.mbPanel||!options.mount)return;
    const host=make('div','mb-object-tools mb-design-trigger');
    host.style.cssText='display:inline-flex;flex:none;vertical-align:middle;align-items:center';
    const root=host.attachShadow({mode:'open'});
    const css=make('style');
    css.textContent=`*{box-sizing:border-box}
      :host{font:14px/1.5 -apple-system,BlinkMacSystemFont,Pretendard,"Malgun Gothic",system-ui,sans-serif;letter-spacing:-.025em}
      button,input,select{font:inherit;color:inherit;letter-spacing:inherit}
      button{background:#f2f4f6;border:none;font-weight:600;cursor:pointer;min-height:36px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:6px 11px;font-size:13px}
      button:disabled{cursor:default;opacity:.4}
      button:not(:disabled):hover{filter:brightness(.95)}
      :focus-visible{outline:2px solid #2957e8;outline-offset:1px}
      [hidden]{display:none!important}
      .open{position:relative;white-space:nowrap;color:#242832;min-height:30px;padding:4px 9px;border:1px solid #dbe0e6;background:#fff;font-size:12px}
      .count{position:absolute;top:-6px;right:-5px;min-width:16px;height:16px;padding:0 4px;line-height:16px;border-radius:12px;background:#ac4915;color:#fff;font-size:10px;text-align:center}
      dialog{border:none;background:#fff;color:#1e2129;box-shadow:0 16px 80px #05153533;padding:0;border-radius:18px;position:fixed;margin:auto 18px auto auto;inset:0;width:min(405px,94vw);max-width:96vw;height:min(800px,94vh);height:min(800px,94dvh);max-height:96dvh;overflow:hidden}
      dialog[open]{display:flex;flex-direction:column}
      dialog::backdrop{background:#10182833}
      .heading,.row,.between,.fields,.bar,.tabs{display:flex;align-items:center;gap:6px}
      .heading,.between{justify-content:space-between}
      .heading{padding:16px 18px 8px}
      strong{font-weight:700}
      .heading strong{font-size:18px}
      .tabs{padding:0 16px;border-bottom:1px solid #e9eaed;gap:14px;overflow-x:auto;flex:none}
      .tabs button{background:none;padding:10px 1px;border-radius:0;color:#737985;border-bottom:2px solid transparent;white-space:nowrap}
      .tabs button[aria-pressed=true]{color:#161c2b;border-color:#171e2e}
      .body{padding:16px;overflow-y:auto;overscroll-behavior:contain;flex:1;scrollbar-width:thin}
      .primary{color:white;background:#1e2330}
      .icon{padding:0;width:34px;height:34px;min-height:34px;background:transparent;flex:none;color:#5c6370}
      .icon:not(:disabled):hover,.icon.on{background:#e9edf3;color:#171d2b}
      .row{padding:6px;border-radius:12px;border:1px solid #e6e8ec;margin:0 0 6px;gap:2px}
      .row.selected{border-color:#6f84bc;background:#f3f6ff}
      .select{flex:1;min-width:0;justify-content:flex-start;text-align:left;background:none;padding:4px}
      .name{display:block;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
      .swatch{height:26px;min-width:26px;display:inline-grid;place-items:center;border-radius:6px;box-shadow:inset 0 0 0 1px #0002;background:#fff}
      .swatch img{object-fit:contain;width:26px;height:26px}
      .row.dim .select{opacity:.55}
      .bar{margin:10px 0}
      .bar button{flex:1}
      p{margin:5px 0;color:#646d7b;word-break:keep-all;font-size:13px}
      .small{font-size:12px;font-weight:500;color:#626c7b}
      .box{margin:16px 0;padding:14px;border:1px solid #e5e9ef;border-radius:14px}
      .fields{gap:9px;padding:6px 0}
      label{flex:1;font-size:12px;min-width:0;color:#545d6d;font-weight:600}
      input:not([type=checkbox]),select{margin-top:4px;background:white;border:1px solid #dce1e8;border-radius:8px;padding:8px 9px;width:100%;min-width:0;color:#1c2130;font-size:14px;font-variant-numeric:tabular-nums}
      input[type=checkbox]{accent-color:#232935;vertical-align:middle;margin:0 6px 1px 0}
      .issue{font-size:13px;color:#8c471b;background:#fff6e9;padding:10px 12px;border-radius:10px;margin:8px 0}
      .issue.error{color:#a73329;background:#fff1ed}
      .issue.good{color:#15785c;background:#edf8f2}
      .notice:not(:empty){padding:10px 17px;color:#334467;background:#f3f6fd;font-size:13px}
      .bottom{padding:12px 16px;border-top:1px solid #ebedf1}
      .bottom button{width:100%;height:42px}
      .list{max-height:245px;overflow-y:auto;scrollbar-width:thin}
      .helper-layout,.helper-colors{margin-top:0}
      .layout-preview{display:block;margin:12px auto;max-width:100%;max-height:174px;width:auto;height:auto;border-radius:7px;outline:1px solid #0001}
      .helper-layout button[aria-pressed=true]{background:#e8efff;color:#214caa}
      .helper-layout .bar{flex-wrap:wrap}
      .helper-layout .bar button{padding:7px 6px;white-space:nowrap;min-height:39px}
      .helper-colors select{margin:9px 0 2px}
      .chips{display:flex;gap:8px;margin:7px 0 13px;flex-wrap:wrap}
      .chips button{flex:1;min-width:30px;max-width:44px;min-height:37px;box-shadow:inset 0 0 0 1px #0002}
      .chips button[aria-pressed=true]{outline:2px solid #232e44;outline-offset:2px}
      .color-demo{text-align:center;box-shadow:inset 0 0 0 1px #0002;padding:12px 8px;border-radius:11px;font-size:22px}
      .helper-colors .primary{width:100%;margin-top:7px}
      @media(max-width:760px){.open span:first-of-type{display:none}.open{padding:3px 6px;border-radius:7px;min-height:27px}dialog{margin:auto auto 8px;height:min(680px,82dvh);width:96vw}.tabs{gap:12px}.body{padding:12px}.heading{padding:10px 14px 4px}.bottom{padding:9px 12px}.list{max-height:183px}}
      @media(max-height:530px){dialog{height:95dvh}.bottom{display:none}}
    `;
    const trigger=button('',()=>open('layers'),'open');
    trigger.title='레이어 및 인쇄 검사';trigger.setAttribute('aria-label','레이어 및 인쇄 검사');
    trigger.setAttribute('aria-haspopup','dialog');
    trigger.innerHTML=svg('layers')+'<span>레이어</span>';
    const badge=make('span','count');badge.hidden=true;trigger.append(badge);
    badge.onclick=e=>{e.stopPropagation();open('quality')};
    const modal=make('dialog');modal.setAttribute('aria-label','도안 관리');
    const heading=make('div','heading'),tabs=make('div','tabs'),body=make('div','body'),bottom=make('div','bottom');
    const note=make('div','notice');note.setAttribute('role','status');
    const close=()=>modal.close();
    heading.append(make('strong','','도안 관리'),action('close','도안 관리 닫기',close));
    bottom.append(button('편집으로 돌아가기',close,'primary'));
    modal.append(heading,tabs,body,note,bottom);
    root.append(css,trigger,modal);
    options.mount.appendChild(host);
    let chosen=null,page='layers',raf=0,noticeTimer,task=0;
    const users=()=>canvas.getObjects().filter(o=>!o.mbSystemOverlay&&!o.mbGuide&&!o.mbDiecutGuide&&!o.mbBackgroundImage&&!o.mbWorkZoneDragPreview&&
      !o.mbSignature&&!o.mbTransfer&&!o.excludeFromExport&&o.type!=='work_zone'&&(!options.allow||options.allow(o)));
    const geometry=()=>{const {context,work}=options.metrics();return check.geometry(context,work)};
    // FontFaceSet.check() alone returns true for unknown families when fallback is available.
    const generic=/^(sans-serif|serif|monospace|system-ui|cursive|fantasy)$/i;
    const familyOf=o=>String(isText(o)?o.fontFamily||'':o.mbTextSource?.fontFamily||'').trim();
    const catalog=()=>options.fonts?.()||[];
    const fontMap=new Map();
    const tester=document.createElement('canvas').getContext('2d');
    function available(family,sample){
      const first=family.split(',')[0].replace(/["']/g,'').trim();
      if(generic.test(first)||family==='Malgun Gothic, sans-serif')return true;
      if(!first||!tester)return false;
      const token=JSON.stringify(first);
      const width=spec=>{tester.font='48px '+spec;return tester.measureText(sample+' Kim한글Wim10').width};
      return ['monospace','serif'].some(base=>width(token+','+base)!==width(base));
    }
    async function queryFamily(family,sample){
      const meta=catalog().find(f=>f.font_family===family);
      if(meta)await options.loadFont?.(meta);
      let matches=[];
      if(document.fonts&&family&&!family.includes(',')){
        matches=await document.fonts.load('32px '+JSON.stringify(family),sample||'한글Aa');
      }
      return matches.length>0||available(family,sample);
    }
    async function fontReady(family,text){
      let timer;
      try{
        return await Promise.race([queryFamily(family,String(text||'').slice(0,500)),
          new Promise(resolve=>{timer=setTimeout(()=>resolve(false),6500)})]);
      }catch(e){return false}
      finally{clearTimeout(timer)}
    }
    function assess(o){
      const family=familyOf(o);
      if(!family)return;
      const sample=String(o.text||o.mbTextSource?.text||'').slice(0,60);
      const key=JSON.stringify([family,/[가-힣]/.test(sample)]);
      if(!fontMap.has(key)){
        fontMap.set(key,'loading');
        let timer;
        Promise.race([queryFamily(family,sample),new Promise(r=>{timer=setTimeout(()=>r(false),6500)})])
          .catch(()=>false).then(ok=>{
            clearTimeout(timer);
            if(!host.isConnected||canvas.disposed)return;
            fontMap.set(key,ok?'ok':'missing');
            if(ok && catalog().some(f=>f.font_family===family) && users().some(item=>isText(item)&&familyOf(item)===family)){
              window.fabric?.cache?.clearFontCache?.(family);
              users().filter(item=>isText(item)&&!item.isEditing&&familyOf(item)===family).forEach(item=>{
                const center=item.getCenterPoint();
                item.initDimensions();
                options.remeasure?.(item);
                item.setPositionByOrigin(center,'center','center');item.setCoords();
              });
              canvas.requestRenderAll();
            }
            refresh();
            if(modal.open&&page==='quality'&&!body.querySelector('select:focus'))render(true);
          });
      }
      return fontMap.get(key);
    }
    function report(o,g=geometry()){
      const info=check.check(o,g);
      if(o.visible!==false&&(isText(o)||o.mbTextSource)){
        info.font=assess(o);
        if(info.font==='missing')info.issues.push({code:'missing',level:'warn',message:isText(o)?
          '글꼴을 확인할 수 없어요 · '+familyOf(o):'원본 글꼴 누락 · 현재 윤곽선은 그대로 인쇄돼요.'});
      }
      return info;
    }
    function substitution(o,line){
      if(!isText(o)){line.append(make('p','','원래 모양을 유지하려면 윤곽선을 그대로 두세요.'));return;}
      if(o.mbLayerLocked||options.canChangeFont?.()===false)return;
      const select=make('select');select.setAttribute('aria-label','대체 글꼴');
      const choices=[{name:'기본 글꼴',font_family:'Malgun Gothic, sans-serif'},...catalog()];
      for(const f of choices){
        if(!f.font_family||f.font_family===o.fontFamily)continue;
        const opt=make('option','',f.name||f.font_family);opt.value=f.font_family;select.append(opt);
      }
      const actions=make('div','bar');
      const replace=button('대체 적용',async()=>{
        const family=select.value;
        if(!family)return;
        const old=o.fontFamily;
        replace.disabled=true;
        try{
          if(!await queryFamily(family,o.text.slice(0,50)))throw Error();
          if(!modal.open||!users().includes(o)||o.mbLayerLocked||old!==o.fontFamily)return;
          commit(o,()=>{
            const center=o.getCenterPoint();
            delete o.mbFontFileUrl;delete o.mbFontId;
            o.set('fontFamily',family);o.initDimensions();
            options.onFont?.(o,choices.find(f=>f.font_family===family));
            options.remeasure?.(o);
            o.setPositionByOrigin(center,'center','center');
            activate(o);
          },true);
          say('글꼴을 바꿨어요. 글자 폭과 줄바꿈을 확인하세요.');
        }catch{say('선택한 글꼴을 불러오지 못했어요. 다른 글꼴을 선택하세요.');}
        finally{replace.disabled=false;}
      },'primary');
      actions.append(button('다시 확인',()=>{fontMap.clear();refresh();render(true)}),replace);
      line.append(select,actions);
    }

    const name=o=>String(o.mbLayerName||o.text||o.mbTextSource?.text||(isImage(o)?'이미지':o.type==='path'?'벡터 도형':'도형')).trim().slice(0,60)||'빈 문구';
    const say=message=>{note.textContent=message;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{note.textContent=''},3600)};
    const selected=()=>chosen&&users().includes(chosen);
    function open(key,object){
      if(options.ready&&!options.ready())return;
      if(options.beforeOpen)options.beforeOpen();
      const active=canvas.getActiveObject();
      if(active?.getObjects && active.type==='activeselection')canvas.discardActiveObject();
      const list=users().reverse();
      chosen=[object,active,chosen].find(o=>list.includes(o))||list.find(o=>o.visible!==false)||list[0];
      if(key==='quality'){
        const g=geometry();
        const problem=list.find(o=>check.drawn(o)&&report(o,g).issues.length);
        if(problem||object)activate(list.includes(object)?object:problem);
      }
      page=key;preferences={};note.textContent='';
      if(!modal.open)modal.showModal();
      render();
    }
    function activate(o){
      chosen=o;
      canvas.discardActiveObject();
      if(o&&o.visible!==false&&!o.mbLayerLocked)canvas.setActiveObject(o);
      canvas.requestRenderAll();
    }
    function commit(o,mutate,geometryChanged=false,finish){
      if(!users().includes(o))return;
      if(options.before)options.before();
      mutate();
      o.setCoords();
      if(geometryChanged)canvas.fire('object:modified',{target:o});
      if(finish)finish();
      if(options.after)options.after(o);
      canvas.requestRenderAll();refresh();
      if(modal.open)render(true);
    }
    function refresh(){
      if(raf)return;
      raf=requestAnimationFrame(()=>{
        raf=0;
        if(!host.isConnected||canvas.disposed)return;
        if(options.ready&&!options.ready()){trigger.disabled=true;return;}
        trigger.disabled=false;
        const g=geometry(),list=users();
        let errors=0;
        for(const o of list)if(report(o,g).issues.length)errors++;
        badge.textContent=String(errors);badge.hidden=!errors;
        trigger.title=errors?'인쇄 확인이 필요한 레이어 '+errors+'개':'레이어 및 인쇄 검사';
      });
    }
    function mark(o,report){
      const out=make('div');
      if(o.visible===false){out.append(make('p','','숨긴 레이어는 인쇄되지 않아요.'));return out;}
      const details=[];
      if(report.printW&&report.printH)details.push(fmt(report.printW)+' × '+fmt(report.printH)+' mm');
      if(report.dpi!=null)details.push(report.dpi+' dpi');
      if(details.length)out.append(make('p','small',details.join(' · ')));
      for(const {level,message,code} of report.issues){
        const line=make('div','issue '+level,message);
        if(code==='missing')substitution(o,line);
        if(['outside','safe','round'].includes(code)&&!o.mbLayerLocked){
          line.append(button('안전 영역에 맞추기',()=>{
            const g=check.region(o,geometry()),b=g.margins,center=o.getCenterPoint();
            const points=o.getCoords(),width=b.right-b.left,height=b.bottom-b.top;
            if(!(width>0&&height>0)||!points.length)return;
            const reach=Math.max(...points.map(p=>{
              const x=2*(p.x-center.x)/width,y=2*(p.y-center.y)/height;
              return g.round?Math.hypot(x,y):Math.max(Math.abs(x),Math.abs(y));
            }));
            const ratio=Math.min(1,.995/Math.max(.01,reach));
            commit(o,()=>{
              o.set({scaleX:o.scaleX*ratio,scaleY:o.scaleY*ratio});
              if(isText(o)&&options.fitType)options.fitType(o,'width',o.width*o.scaleX);
              o.setPositionByOrigin(new fabric.Point((b.left+b.right)/2,(b.top+b.bottom)/2),'center','center');
            },true);
            say('안전 영역 중앙에 배치했어요. 재단선을 확인하세요.');
          }));
        }
        if(code==='dpi'&&report.fit>0&&report.fit<1){
          const width=Math.floor(report.printW*report.fit*10)/10;
          line.append(make('p','','가로 '+width+' mm 이하로 줄이면 200 dpi 이상이에요.'));
          if(!o.mbLayerLocked)line.append(button('200 dpi로 맞추기',()=>commit(o,()=>{
            const center=o.getCenterPoint();
            o.set({scaleX:o.scaleX*report.fit*.9999,scaleY:o.scaleY*report.fit*.9999});
            o.setPositionByOrigin(center,'center','center');
          },true)));
        }
        out.append(line);
      }
      return out;
    }
    function precision(o,g){
      const box=make('section','box');
      const label=make('div','between');
      label.append(make('strong','','크기와 위치'),make('span','small',g.px&&g.py?'mm · 중심 기준':'px · 중심 기준'));
      const grid=make('form'),inputs={};
      grid.onsubmit=e=>e.preventDefault();
      const center=o.getCenterPoint();
      const px=g.px||1,py=g.py||1;
      const current=report(o,g);
      const initial={
        width:current.printW||o.width*Math.abs(o.scaleX),
        height:current.printH||o.height*Math.abs(o.scaleY),
        x:(center.x-g.left)/px,y:(center.y-g.top)/py,angle:o.angle||0
      };
      function field(row,key,title) {
        const wrap=make('label','',title), input=make('input');
        input.type='number';input.step='any';input.inputMode='decimal';
        input.value=fmt(initial[key]);input.required=true;input.setAttribute('aria-label',title);
        if(key==='width'||key==='height')input.min='0.01';
        inputs[key]=input;
        wrap.append(input);row.append(wrap);
      }
      const size=make('div','fields'),pos=make('div','fields'),angles=make('div','fields');
      field(size,'width','가로');field(size,'height','세로');
      field(pos,'x','중심 X');field(pos,'y','중심 Y');field(angles,'angle','회전각 (°)');
      const lock=make('input');lock.type='checkbox';lock.checked=true;
      const ratio=make('label');ratio.append(lock,'비율 유지');angles.append(ratio);
      if(isText(o)){lock.disabled=true;ratio.title='문자는 글꼴 비율을 유지합니다.';}
      let keyChanged=null;
      for(const key of ['width','height']){
        const other=key==='width'?'height':'width';
        inputs[key].oninput=()=>{
          keyChanged=key;
          if(lock.checked&&inputs[key].valueAsNumber>0)inputs[other].value=fmt(inputs[key].valueAsNumber*initial[other]/initial[key]);
        };
      }
      lock.onchange=()=>{if(lock.checked)inputs[keyChanged||'width'].oninput()};
      const actions=make('div','bar');
      const middle=button('중앙 정렬',()=>{
        inputs.x.value=fmt(g.width/(2*px));
        inputs.y.value=fmt(g.height/(2*py));
      });
      const apply=button('수치 적용',()=>{
        if(!grid.reportValidity()||!users().includes(o)||o.mbLayerLocked||o.visible===false)return;
        const v={};
        for(const key in initial)v[key]=inputs[key].value===fmt(initial[key])?initial[key]:inputs[key].valueAsNumber;
        let sx=v.width/initial.width,sy=v.height/initial.height;
        if(lock.checked)sx=sy=keyChanged==='height'?sy:sx;
        const dx=g.left+v.x*px,dy=g.top+v.y*py;
        const limit=8*Math.max(canvas.width,canvas.height);
        if(![sx,sy,dx,dy,v.angle].every(Number.isFinite)||sx<=0||sy<=0||Math.abs(dx)>limit||Math.abs(dy)>limit||
          Math.max(o.width*o.scaleX*sx,o.height*o.scaleY*sy)>limit||Math.min(o.width*o.scaleX*sx,o.height*o.scaleY*sy)<.1)
          return say('크기와 위치를 다시 확인해 주세요.');
        const axis=keyChanged==='height'?'height':'width';
        const angle=v.angle*Math.PI/180;
        const unit=axis==='width'?Math.hypot(Math.cos(angle)/px,Math.sin(angle)/py):Math.hypot(Math.sin(angle)/px,Math.cos(angle)/py);
        const desired=v[axis]/unit;
        if(lock.checked)sx=sy=desired/(o[axis]*Math.abs(axis==='width'?o.scaleX:o.scaleY));
        commit(o,()=>{
          o.set({angle:((v.angle%360)+360)%360,scaleX:o.scaleX*sx,scaleY:o.scaleY*sy});
          if(isText(o)&&options.fitType)options.fitType(o,axis,desired);
          o.setPositionByOrigin(new fabric.Point(dx,dy),'center','center');
          activate(o);
        },true,()=>{
          if(!isText(o)||!options.fitType)return;
          // The padded Fabric text control rounds up to integer pixels. Keep fractional mm.
          const ratio=desired/o[axis];
          if(Math.abs(ratio-1)>.06||o.fontSize*ratio<4)return;
          o.set({scaleX:ratio,scaleY:ratio});
          o.setPositionByOrigin(new fabric.Point(dx,dy),'center','center');
          o.setCoords();
          options.limit?.(o);
        });
        const result=report(o,g),actual=o.getCenterPoint();
        const offset=Math.hypot(actual.x-dx,actual.y-dy);
        const distance=Math.abs((axis==='height'?result.printH:result.printW)-v[axis]);
        say(offset>.5||(g.px&&distance>.02)?'글꼴이나 작업 영역 때문에 값이 조정됐어요. 적용된 수치를 확인하세요.':'입력한 수치를 적용했어요.');
      },'primary');
      grid.onsubmit=e=>{e.preventDefault();apply.click()};
      actions.append(middle,apply);grid.append(size,pos,angles,actions);
      box.append(label,grid,make('p','small','작업면 왼쪽 위가 기준점입니다. X는 오른쪽, Y는 아래쪽으로 커집니다.'));
      return box;
    }
    async function duplicate(o){
      if(o.mbLayerLocked||o.visible===false||!users().includes(o))return;
      if(options.duplicateAllowed&&!options.duplicateAllowed(o))return say('이 상품은 레이어를 복제할 수 없어요.');
      const id=++task;
      try {
        const copy=await o.clone(['mbUser','mbTextSource','mbPrecision','mbLayerName','mbLaserSettings','mbFoil','mbFoilOriginalFill',
          'mbFoilOriginalStroke','mbLaserThreshold','mbLaserStyle','mbWorkZoneId']);
        if(id!==task||!modal.open||!users().includes(o))return;
        if(options.before)options.before();
        copy.set({left:o.left+12,top:o.top+12,mbUser:true,mbLayerName:name(o).slice(0,50)+' 복사본'});
        if(options.prepare)options.prepare(copy);
        canvas.insertAt(canvas.getObjects().indexOf(o)+1,copy);
        activate(copy);
        commit(copy,()=>{});
      } catch{say('복제에 실패했어요. 원본을 확인해 주세요.')}
    }
    function drawLayers(g){
      const list=users().reverse();
      const hdr=make('div','between');
      hdr.append(make('strong','','레이어 '+list.length),make('span','small','위쪽이 앞면'));
      body.append(hdr);
      if(!list.length){body.append(make('p','','텍스트나 이미지를 추가하면 이곳에서 크기와 순서를 바꿀 수 있어요.'));return;}
      const stack=make('div','list');
      body.append(stack);
      stack.style.marginTop='9px';
      for(const o of list){
        const hidden=o.visible===false,locked=!!o.mbLayerLocked;
        const row=make('div','row'+(o===chosen?' selected':'')+(hidden?' dim':''));
        const choose=button('',()=>{
          activate(o);render(true);
        },'select');
        choose.title=name(o);choose.setAttribute('aria-label','선택 '+name(o));choose.setAttribute('aria-pressed',String(chosen===o));
        const chip=make('span','swatch');
        if(isImage(o)){
          const src=o._originalElement?.src;
          if(/^data:image\/(png|jpeg|webp|gif);/i.test(src||'')){
            const img=make('img');img.src=src;img.alt='';chip.append(img);
          } else chip.textContent='▧';
        } else {
          chip.textContent=isText(o)?'T':'◆';
          if(typeof o.fill==='string'&&/^#[a-f0-9]{6}$/i.test(o.fill))chip.style.color=o.fill;
        }
        const title=make('span','name',name(o));
        choose.append(chip,title);
        if(report(o,g).issues.length)choose.append(make('span','count-inline','!'));
        const show=action(hidden?'hide':'eye',hidden?'표시':'숨기기',()=>{
          if(locked)return;
          if(options.pinned?.(o))return say('칼선을 해제한 뒤 숨길 수 있습니다.');
          commit(o,()=>{
            canvas.discardActiveObject();o.set('visible',hidden);activate(o);
          });
        });
        show.disabled=locked;
        const lock=action(locked?'lock':'unlock',locked?'잠금 해제':'잠금',()=>{
          commit(o,()=>{
            canvas.discardActiveObject();
            o.set({mbLayerLocked:!locked,selectable:locked,evented:locked,hasControls:locked});
            activate(o);
          });
        });
        lock.classList.toggle('on',locked);
        row.append(choose,show,lock);stack.append(row);
      }
      if(!selected())return;
      const o=chosen,idx=list.indexOf(o);
      if(o.mbLayerLocked){body.append(make('p','','잠금 아이콘을 눌러 편집을 다시 시작하세요.'));return;}
      if(o.visible===false){body.append(make('p','','숨긴 레이어는 출력되지 않습니다. 눈 아이콘으로 다시 표시할 수 있어요.'));return;}
      const commands=make('div','bar');
      for(const dir of [-1,1]){
        const b=action(dir===-1?'up':'down',dir===-1?'레이어 앞으로':'레이어 뒤로',()=>{
          const target=canvas.getObjects().indexOf(list[idx+dir]);
          if(target>=0)commit(o,()=>{canvas.moveObjectTo(o,target);activate(o)});
        });
        b.disabled=!list[idx+dir];commands.append(b);
      }
      const copy=action('copy','레이어 복제',()=>duplicate(o));
      copy.append('복제');
      if(options.duplicateAllowed&&!options.duplicateAllowed(o))copy.disabled=true;
      commands.append(copy);
      const rename=button('이름 변경',()=>{
        const row=make('div','fields'),input=make('input');
        input.value=name(o);input.maxLength=60;input.setAttribute('aria-label','레이어 이름');
        const apply=button('저장',()=>{
          const title=input.value.trim();
          if(title)commit(o,()=>o.set('mbLayerName',title));
        });
        apply.style.flex='none';
        input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)apply.click()};
        row.append(input,apply);commands.replaceWith(row);input.focus();input.select();
      });
      commands.append(rename);body.append(commands,mark(o,report(o,g)),precision(o,g));
    }
    function drawChecks(g){
      const rows=users().filter(check.drawn).map(o=>({o,result:report(o,g)}));
      if(!rows.length){body.append(make('p','','표시된 인쇄 요소가 없습니다.'));return;}
      const pending=rows.some(r=>r.result.font==='loading');
      const count=rows.filter(row=>row.result.issues.length).length;
      body.append(make('strong','',count?'확인이 필요한 레이어 '+count+'개':pending?'글꼴 확인 중…':'검사한 항목에 문제가 없어요'),
        make('p','','이미지 200 dpi 이상 권장 · 150 dpi 미만 주의. 벡터는 해상도 검사에서 제외합니다.'));
      for(const {o,result} of rows.sort((a,b)=>Number(b.o===chosen)-Number(a.o===chosen)||b.result.issues.length-a.result.issues.length)){
        const box=make('div','box'),head=make('div','between');
        const pick=button('선택',()=>{activate(o);page='layers';render()});
        head.append(make('strong','name',name(o)),pick);box.append(head,mark(o,result));
        if(!result.issues.length)box.append(make('div','issue good',result.font==='loading'?'글꼴 확인 중…':'확인 완료'));
        body.append(box);
      }
    }
    async function drawVersions(){
      const api=options.versions,token=++task;
      const desc=make('p','','이 브라우저에 최근 6개 버전을 최대 24시간 보관해요. 같은 도안은 한 번만 표시해요. 공용 기기에서는 사용에 주의하세요.');
      const input=make('input');input.placeholder='버전 이름 (선택)';input.maxLength=32;input.setAttribute('aria-label','버전 이름');
      const bar=make('div','bar'),list=make('div');
      const save=button('현재 버전 보관',async()=>{
        save.disabled=true;
        try{
          await api.save(input.value.trim()||'직접 보관');
          if(token===task&&page==='versions'){render();say('이 기기에 보관했어요.');}
        }catch(e){say(e.message||'버전을 저장하지 못했어요.');}
        finally{save.disabled=false;}
      },'primary');
      bar.append(save);
      body.append(desc,input,bar,list);
      try{
        const rows=await api.list();
        if(token!==task||page!=='versions')return;
        if(!rows.length)list.append(make('p','','아직 보관한 버전이 없어요.'));
        for(const entry of rows){
          const card=make('div','box'),info=make('div','between'),actions=make('div','bar');
          let data;
          try{data=JSON.parse(entry.data)}catch{continue}
          const objects=data.canvas?.objects||[];
          const summary=objects.filter(o=>o.visible!==false).map(name).slice(0,3).join(' · ');
          info.append(make('strong','name',entry.label),make('span','small',new Date(entry.time).toLocaleString('ko-KR',{hour12:false})));
          const restore=button('복원',()=>{
            actions.replaceChildren();
            const apply=button('이 버전으로 복원',async()=>{
              if(token!==task||page!=='versions'||!modal.open)return;
              apply.disabled=true;
              try{await api.restore(entry)}
              catch(e){
                if(!modal.open)open('versions');
                say(e.message||'복원하지 못했어요.');
              }finally{apply.disabled=false;}
            },'primary');
            actions.append(button('취소',()=>render(true)),apply);
            say('현재 작업은 복원 직전 버전으로 보관해요. 상품에는 직접 저장할 때 반영돼요.');
          });
          actions.append(restore);
          card.append(info,make('p','',objects.length+'개 레이어 · '+summary.slice(0,72)),actions);list.append(card);
        }
      }catch(e){if(token===task){save.disabled=true;list.append(make('p','issue',e.message||'버전 목록을 읽지 못했어요.'));}}
    }
    let advisorLoad,preferences={};
    function loadAdvisor(){
      if(window.MbSuggestions)return Promise.resolve(window.MbSuggestions);
      if(!advisorLoad)advisorLoad=new Promise((resolve,reject)=>{
        const js=document.createElement('script');
        js.src=new URL('mb-suggestions.js?v=1',panelSrc).href;
        js.onload=()=>window.MbSuggestions?resolve(window.MbSuggestions):reject(Error());
        js.onerror=reject;
        document.head.append(js);
      }).catch(e=>{advisorLoad=null;throw e});
      return advisorLoad;
    }
    function currentBackground(){
      const color=options.productColor?.()||canvas.backgroundColor;
      return /^#[\da-f]{6}$/i.test(color)?color:'#ffffff';
    }
    const editable=o=>o.visible!==false&&!o.mbLayerLocked&&!o.mbDiecut&&!options.pinned?.(o)&&
      !o.lockMovementX&&!o.lockMovementY&&!o.lockScalingX&&!o.lockScalingY;
    async function drawHelper(g){
      const list=users().filter(check.drawn);
      if(!list.length){body.append(make('p','','글자나 사진을 넣으면 배치와 색을 추천해 드려요.'));return;}
      const loading=make('p','','배치와 색상 계산 중…');
      body.append(loading);
      let advisor;
      try{advisor=window.MbSuggestions||await loadAdvisor()}catch{
        loading.textContent='추천 도구를 불러오지 못했습니다. 탭을 다시 열어 주세요.';return;
      }
      if(!loading.isConnected||page!=='helper')return;
      loading.remove();
      const bg=currentBackground();
      const region=check.region(chosen&&list.includes(chosen)?chosen:list[0],g);
      if(region?.width&&region?.height)drawLayout(advisor,region,g,list,bg);
      else body.append(make('p','','규격이 등록된 도안에서 배치를 추천할 수 있습니다.'));
      drawColors(advisor,list,bg);
    }
    function drawLayout(advisor,zone,g,list,bg){
      const section=make('section','box helper-layout');
      body.append(section);
      const title=make('div','between');
      title.append(make('strong','','자동 배치'),make('span','small',fmt(zone.mmW)+' × '+fmt(zone.mmH)+' mm'));
      section.append(title);
      const layerSet=list.filter(o=>check.region(o,g)===zone);
      const allowed=layerSet.filter(o=>editable(o)&&!o.mbFoil&&!o.skewX&&!o.skewY&&!o.group&&
        (!isText(o)||!Object.keys(o.styles||{}).length));
      const fixed=canvas.getObjects().filter(o=>check.drawn(o)&&!allowed.includes(o)&&
        !o.mbBackgroundImage&&!o.isEditing&&typeof o.getBoundingRect==='function');
      const movable=allowed.sort((a,b)=>Number(isImage(b))-Number(isImage(a)));
      if(!movable.length||movable.length>12||options.canArrange?.()===false){
        section.append(make('p','','한 인쇄면에 일반 글자나 사진, 도형 1~12개가 필요해요. 잠금, 칼선과 후가공이 있는 개체는 위치를 유지합니다.'));
        return;
      }
      const preview=make('canvas','layout-preview');
      const axis=make('div','bar');
      const description=make('p');
      const summary=make('p','small');
      const controls=make('div','bar');
      const compare=button('원래 배치',()=>{before=!before;paint()});
      const reverse=button('순서 반전',()=>{inverted=preferences.inverted=!inverted;before=false;calculate()});
      const apply=button('배치 적용',applyLayout,'primary');
      controls.append(compare);
      if(movable.length>1)controls.append(reverse);
      controls.append(apply);
      section.append(description,preview);
      if(movable.length>1)section.append(axis);
      const upright=make('input');upright.type='checkbox';
      upright.checked=!!preferences.upright;
      if(movable.some(o=>Math.abs(o.angle%360)>.01)){
        const straight=make('label');
        straight.append(upright,'기울어진 요소를 수평으로 맞추기');
        section.append(straight);
      }
      upright.onchange=()=>{preferences.upright=upright.checked;before=false;calculate()};
      section.append(summary,controls);
      section.append(make('p','small','안전 영역 안에 맞추고 사진은 200 dpi를 기준으로 크기를 제한해요. 레이어 순서는 유지됩니다.'));
      if(g.zones?.length)section.append(make('p','small','선택한 인쇄면에만 적용해요. 다른 면은 레이어에서 선택하세요.'));
      let direction=preferences.direction||'auto',inverted=!!preferences.inverted,proposal=null,before=false;
      let frozen;
      const measure=o=>{
        const rect=o.getBoundingRect();
        const info=report(o,g);
        if(upright.checked){
          rect.width=o.getScaledWidth();
          rect.height=o.getScaledHeight();
        }
        const minScale=isText(o)?4/(o.fontSize*o.scaleY):1/Math.max(1,rect.width,rect.height);
        const maxScale=info.dpi!=null?Math.min(o.width*25.4/info.printW,o.height*25.4/info.printH)/200:
          isText(o)?4096/(o.fontSize*o.scaleY):Infinity;
        return {image:isImage(o),width:rect.width,height:rect.height,minScale,maxScale};
      };
      for(const [mode,label] of [['auto','자동'],['column','위아래'],['row','좌우']]){
        const b=button(label,()=>{direction=preferences.direction=mode;before=false;calculate()});
        b.dataset.mode=mode;
        axis.append(b);
      }
      function calculate(){
        frozen=movable.map(measure);
        proposal=advisor.arrange(zone,frozen,fixed.map(o=>o.getBoundingRect()),direction,inverted);
        for(const b of axis.children)b.setAttribute('aria-pressed',String(b.dataset.mode===direction));
        paint();
      }
      function paint(){
        const next=proposal&&!before;
        compare.textContent=before?'추천 배치':'원래 배치';
        compare.disabled=reverse.disabled=!proposal;
        apply.disabled=!next;
        description.textContent='편집 가능 '+movable.length+'개'+(layerSet.length>movable.length?' · 고정 '+(layerSet.length-movable.length)+'개':'');
        if(!proposal)summary.textContent='서로 겹치지 않게 배치할 공간이 부족해요. 잠긴 요소의 위치나 크기를 확인하세요.';
        else if(before)summary.textContent='현재 배치 · 도안은 아직 바뀌지 않았어요.';
        else{
          const sizes=proposal.layout.map((a,i)=>fmt(a.scale*frozen[i].width/g.px));
          summary.textContent='예상 가로폭 '+sizes.slice(0,4).join(' / ')+' mm'+(sizes.length>4?' 외 '+(sizes.length-4)+'개':'');
        }
        const factor=Math.min(640/zone.width,392/zone.height);
        preview.width=Math.max(1,Math.round(factor*zone.width));
        preview.height=Math.max(1,Math.round(factor*zone.height));
        preview.setAttribute('aria-label',next?'추천 배치 미리보기':'현재 배치 미리보기');
        const c=preview.getContext('2d');
        c.save();
        if(zone.round){c.beginPath();c.ellipse(preview.width/2,preview.height/2,preview.width/2,preview.height/2,0,0,2*Math.PI);c.clip()}
        c.fillStyle=bg;c.fillRect(0,0,preview.width,preview.height);
        c.scale(factor,factor);c.translate(-zone.left,-zone.top);
        for(const obj of list){
          const i=movable.indexOf(obj);
          c.save();
          try{
            if(next&&i>=0){
              const m=proposal.layout[i],p=obj.getCenterPoint();
              c.translate(m.cx,m.cy);c.scale(m.scale,m.scale);
              if(upright.checked)c.rotate(-obj.angle*Math.PI/180);
              c.translate(-p.x,-p.y);
            }
            obj.render(c);
          }catch{
            summary.textContent='미리보기를 읽지 못했어요. 원래 배치를 유지하세요.';
            apply.disabled=true;
          }finally{c.restore()}
        }
        const b=zone.margins;
        c.beginPath();
        if(zone.round)c.ellipse((b.left+b.right)/2,(b.top+b.bottom)/2,(b.right-b.left)/2,(b.bottom-b.top)/2,0,0,Math.PI*2);
        else c.rect(b.left,b.top,b.right-b.left,b.bottom-b.top);
        c.setLineDash([6/factor,6/factor]);c.strokeStyle='#6483a8';c.lineWidth=1.5/factor;c.stroke();
        c.restore();
      }
      function applyLayout(){
        if(!proposal||before||!modal.open||movable.some(o=>!users().includes(o)||!editable(o)))return;
        const fields=['left','top','width','height','angle','scaleX','scaleY','fontSize','mbPrecision'];
        const previous=movable.map(o=>Object.fromEntries(fields.map(k=>[k,o[k]])));
        options.before?.();
        try{
          movable.forEach((o,i)=>{
            const {scale,cx,cy}=proposal.layout[i];
            if(upright.checked)o.set('angle',0);
            if(isText(o)&&options.fitType)options.fitType(o,'width',o.width*o.scaleX*scale);
            else o.set({scaleX:o.scaleX*scale,scaleY:o.scaleY*scale});
            o.setPositionByOrigin(new fabric.Point(cx,cy),'center','center');
            o.setCoords();
          });
          const seen=fixed.map(o=>o.getBoundingRect());
          for(const o of movable){
            const a=o.getBoundingRect();
            const hit=seen.some(b=>a.left<b.left+b.width&&b.left<a.left+a.width&&
              a.top<b.top+b.height&&b.top<a.top+a.height);
            if(hit||check.check(o,zone).issues.some(issue=>['outside','round','safe','dpi'].includes(issue.code)))throw Error();
            seen.push(a);
          }
        }catch{
          movable.forEach((o,i)=>{o.set(previous[i]);o.setCoords()});
          canvas.requestRenderAll();
          say('안전 영역이나 해상도를 유지하기 어려워 원래 배치로 돌렸어요.');
          return;
        }
        activate(chosen&&movable.includes(chosen)?chosen:movable[0]);
        options.after?.(chosen);
        canvas.requestRenderAll();
        refresh();
        render(true);
        say('배치를 적용했어요. 되돌리기로 이전 위치를 복구할 수 있습니다.');
      }
      calculate();
    }
    function drawColors(advisor,list,bg){
      const section=make('section','box helper-colors');
      section.append(make('strong','','글자와 도형 색상'));
      body.append(section);
      const eligible=list.filter(o=>!o.mbLayerLocked&&(isText(o)||o.type==='path')&&!o.mbFoil&&
        !options.pinned?.(o)&&typeof o.fill==='string'&&options.color?.(o)!==false&&!Object.keys(o.styles||{}).length);
      if(!eligible.length){
        section.append(make('p','','색상을 바꿀 수 있는 일반 문자나 윤곽선을 넣어 주세요.'));
        return;
      }
      const target=make('select');
      target.setAttribute('aria-label','색상 적용 대상');
      eligible.forEach((o,i)=>target.add(new Option(name(o),String(i))));
      target.selectedIndex=Math.max(0,eligible.indexOf(preferences.subject||chosen));
      section.append(target);
      const images=list.filter(isImage);
      const photo=make('select');
      if(images.length){
        photo.setAttribute('aria-label','색상을 가져올 사진');
        images.forEach((o,i)=>photo.add(new Option('사진 '+(i+1)+' · '+name(o),String(i))));
        photo.selectedIndex=Math.max(0,images.indexOf(preferences.image||chosen));
        if(images.length>1)section.append(photo);
      }
      const output=make('div');
      section.append(output);
      function refreshColors(){
        output.replaceChildren();
        let samples=[];
        const source=images[photo.selectedIndex];
        if(source){
          try{
            const sample=make('canvas');
            sample.width=sample.height=56;
            const context=sample.getContext('2d',{willReadFrequently:true});
            context.drawImage(source.getElement(),0,0,56,56);
            samples=advisor.palette(context.getImageData(0,0,56,56).data);
          }catch{}
          if(!samples.length)output.append(make('p','','사진 색상을 읽지 못해 기본 조합을 추천해요.'));
        }
        const subject=eligible[target.selectedIndex];
        preferences.subject=subject;preferences.image=source;
        const demo=make('div','color-demo');
        const sampleText=make('strong','name',subject.text||subject.mbTextSource?.text||'가나다 Aa');
        const sampleLabel=make('p','small');
        demo.style.backgroundColor=bg;
        demo.append(sampleText);
        let choice=null;
        const apply=button('색상 적용',()=>{
          if(!choice||!users().includes(subject)||subject.mbLayerLocked||subject.mbFoil||
            options.color?.(subject)===false||subject.visible===false)return;
          preferences.applied={subject,choice};
          activate(subject);
          commit(subject,()=>subject.set('fill',choice),true);
          say('선택한 레이어에 '+choice+' 색상을 적용했어요.');
        },'primary');
        apply.disabled=true;
        function pick(shade){
          choice=shade;
          sampleText.style.color=shade;
          sampleLabel.textContent=shade+' · 바탕 '+bg.toUpperCase()+' · 화면 명암비 '+advisor.contrast(shade,bg).toFixed(1)+' : 1';
          for(const swatch of output.querySelectorAll('button[data-color]'))
            swatch.setAttribute('aria-pressed',String(swatch.dataset.color===shade));
          apply.disabled=String(subject.fill).toLowerCase()===shade.toLowerCase();
        }
        function chips(label,shades){
          const strip=make('div','chips');
          strip.setAttribute('role','group');strip.setAttribute('aria-label',label);
          for(const shade of shades){
            const swatch=button('',()=>pick(shade));
            swatch.title=shade;
            swatch.setAttribute('aria-label',label+' '+shade);
            swatch.dataset.color=shade;
            swatch.style.backgroundColor=shade;
            strip.append(swatch);
          }
          output.append(make('p','small',label),strip);
        }
        if(samples.length)chips('사진에서 가져온 색',samples);
        const suggestions=advisor.colors(samples,bg);
        chips('바탕과 구분되는 색',suggestions);
        output.append(demo,sampleLabel,make('p','small','바탕 단색을 기준으로 비교해요. 사진 위의 글자와 실제 출력 색상은 별도로 확인하세요.'),apply);
        const saved=preferences.applied;
        pick(saved?.subject===subject&&saved.choice===subject.fill?saved.choice:
          suggestions.find(c=>c.toLowerCase()!==subject.fill.toLowerCase())||suggestions[0]);
      }
      target.onchange=photo.onchange=refreshColors;
      refreshColors();
    }
    const pages={layers:['레이어',drawLayers],quality:['인쇄 검사',drawChecks],helper:['추천',drawHelper]};
    if(options.versions)pages.versions=['버전',drawVersions];
    function render(keep=false){
      const y=keep?body.scrollTop:0,scroll=keep?body.querySelector('.list')?.scrollTop:0;
      const g=geometry();
      tabs.replaceChildren();
      for(const [id,[title]] of Object.entries(pages)){
        const tab=button(title,()=>{
          if(id==='quality'){
            const affected=users().filter(check.drawn).filter(o=>report(o,g).issues.length);
            if(affected.length&&!affected.includes(chosen))activate(affected[0]);
          }
          page=id;note.textContent='';render();
        });
        tab.setAttribute('aria-pressed',String(page===id));tabs.append(tab);
      }
      body.replaceChildren();
      pages[page][1](g);
      body.scrollTop=y;
      const stack=body.querySelector('.list');
      if(stack){
        const row=stack.querySelector('.selected');
        if(scroll!=null)stack.scrollTop=scroll;
        else if(row)stack.scrollTop=row.offsetTop-stack.offsetTop;
      }
    }
    function closePanel(){task++;if(modal.open)modal.close();badge.hidden=true}
    modal.addEventListener('close',()=>{task++;preferences={};refresh();canvas.calcOffset()});
    modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
    const onAdd=e=>{if(e.target)enforce(e.target);refresh()};
    canvas.on('object:added',onAdd);
    const events=['object:removed','object:modified','object:scaling','object:moving','object:rotating','text:changed','selection:created','selection:updated','selection:cleared'];
    events.forEach(event=>canvas.on(event,refresh));
    canvas.mbPanel={refresh,close:closePanel,open,report,fontReady,
      fontChoices:()=>catalog(),
      canSubstitute:()=>options.canChangeFont?.()!==false,
      checkFonts(){fontMap.clear();refresh()},
      hasMissing(){return users().some(o=>isText(o)&&o.visible!==false&&assess(o)==='missing')},
      get active(){return modal.open},
      dispose(){
        closePanel();host.remove();cancelAnimationFrame(raf);clearTimeout(noticeTimer);
        canvas.off('object:added',onAdd);events.forEach(event=>canvas.off(event,refresh));
      }};
    users().forEach(enforce);
    refresh();
  };
})();
