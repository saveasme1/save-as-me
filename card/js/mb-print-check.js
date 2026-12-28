// Shared by the live editor, save endpoint, order detail and production manifest.
(function(root, factory) {
  if (typeof module==='object' && module.exports && typeof window==='undefined') module.exports=factory();
  else root.MbPrintCheck=factory();
})(typeof window==='undefined'?null:window,function(){
  'use strict';
  const MIN_EFFECTIVE_DPI=150, WARN_EFFECTIVE_DPI=200, MIN_FONT_SIZE_PX=8, MIN_STROKE_WIDTH=.5;
  const positive=(v,fallback=0)=>Number.isFinite(+v)&&+v>0?+v:fallback;
  const drawn=o=>o && !o.mbGuide && !o.mbDiecutGuide && !o.mbSystemOverlay && !o.mbWorkZoneDragPreview &&
    !o.excludeFromExport && o.visible!==false && o.opacity!==0 && o.type!=='work_zone';
  const text=o=>/^(i-?text|text|textbox)$/i.test(o.type);
  const image=o=>String(o.type).toLowerCase()==='image';
  function geometry(context={},work){
    context=context||{};
    const w=positive(context.canvas_px_w||context.canvasPxW), h=positive(context.canvas_px_h||context.canvasPxH);
    const b=work?.box_px;
    const hasBox=positive(b?.width)&&positive(b?.height)&&positive(work?.width_mm)&&positive(work?.height_mm);
    const left=hasBox?Number(b.left)||0:0,top=hasBox?Number(b.top)||0:0;
    const width=hasBox?+b.width:w,height=hasBox?+b.height:h;
    const mmW=positive(hasBox?work.width_mm:context.width_mm),mmH=positive(hasBox?work.height_mm:context.height_mm);
    const px=mmW?width/mmW:0,py=mmH?height/mmH:0;
    const innerW=positive(work?.content_safe_width_mm,positive(work?.safe_width_mm,mmW));
    const innerH=positive(work?.content_safe_height_mm,positive(work?.safe_height_mm,mmH));
    const insetX=hasBox?Math.max(0,(mmW-innerW)*px/2):0;
    const insetY=hasBox?Math.max(0,(mmH-innerH)*py/2):0;
    const safe=context.content_safe||context.safe_mm||{};
    const safeBox=work?.safe_box_px;
    const boundary={left,top,right:left+width,bottom:top+height};
    const margins=positive(safeBox?.width)&&positive(safeBox?.height)?
      {left:+safeBox.left,top:+safeBox.top,right:+safeBox.left+ +safeBox.width,bottom:+safeBox.top+ +safeBox.height}:
      {left:left+insetX+positive(safe.left)*px,top:top+insetY+positive(safe.top)*py,
        right:left+width-insetX-positive(safe.right)*px,bottom:top+height-insetY-positive(safe.bottom)*py};
    const box={left,top,width,height,mmW,mmH,px,py,boundary,margins,round:!!work?.round};
    const regions=Array.isArray(work?.zones_px)?work.zones_px.slice(0,64):[];
    if(regions.length>1&&px&&py){
      box.zones=regions.filter(z=>positive(z?.width)&&positive(z?.height)&&
        Number.isFinite(+z.left)&&Number.isFinite(+z.top)).map(z=>({
          ...geometry({}, {box_px:z,width_mm:z.width/px,height_mm:z.height/py,
            safe_box_px:z.safe_box_px,round:z.round}),id:z.zoneId
        }));
    }
    return box;
  }
  function corners(o){
    const width=Math.max(.1,positive(o.width)*Math.abs(+o.scaleX||1));
    const height=Math.max(.1,positive(o.height)*Math.abs(+o.scaleY||1));
    const ox=o.originX==='center'?.5:o.originX==='right'?1:0;
    const oy=o.originY==='center'?.5:o.originY==='bottom'?1:0;
    const angle=(+o.angle||0)*Math.PI/180, cos=Math.cos(angle),sin=Math.sin(angle);
    return [[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>{
      const x=width*(u-ox),y=height*(v-oy);
      return {x:(+o.left||0)+cos*x-sin*y,y:(+o.top||0)+sin*x+cos*y};
    });
  }
  function exceeds(points,b,round) {
    const cx=(b.left+b.right)/2,cy=(b.top+b.bottom)/2;
    if(round && cx>b.left && cy>b.top)
      return points.some(p=>Math.hypot((p.x-cx)/(cx-b.left+2),(p.y-cy)/(cy-b.top+2))>1);
    return points.some(p=>p.x<b.left-2||p.x>b.right+2||p.y<b.top-2||p.y>b.bottom+2);
  }
  // Artwork must fit one real print surface. The space between two faces is not printable.
  function region(o,g,points=corners(o)){
    if(!g.zones?.length)return g;
    const target=g.zones.find(z=>z.id&&z.id===o.mbWorkZoneId);
    if(target)return target;
    const x=(points[0].x+points[2].x)/2,y=(points[0].y+points[2].y)/2;
    let best,score=Infinity;
    for(const zone of g.zones){
      if(!exceeds(points,zone.margins,zone.round))return zone;
      const b=zone.boundary;
      const distance=Math.hypot(x-(b.left+b.right)/2,y-(b.top+b.bottom)/2);
      const cost=exceeds(points,b,false)?distance:distance/(1+distance)-2;
      if(cost<score){score=cost;best=zone;}
    }
    return best||g;
  }
  function check(o,g){
    const issues=[];
    const warn=(code,message,level='warn')=>issues.push({code,message,level});
    const sx=Math.abs(+o.scaleX||1),sy=Math.abs(+o.scaleY||1);
    const width=positive(o.width)*sx,height=positive(o.height)*sy;
    const angle=(+o.angle||0)*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
    const unitX=g.px&&g.py?Math.hypot(cos/g.px,sin/g.py):0;
    const unitY=g.px&&g.py?Math.hypot(sin/g.px,cos/g.py):0;
    const printW=width*unitX,printH=height*unitY;
    const points=corners(o), info={issues,points,printW,printH};
    if(!drawn(o))return info;
    if(text(o)){
      const size=positive(o.fontSize)*sy;
      if(size&&size<MIN_FONT_SIZE_PX)warn('small','작은 글씨 ('+Math.round(size)+'px): "'+String(o.text||'').slice(0,12)+'"');
      if(!String(o.fontFamily||'').trim())warn('font','글꼴 정보 없음 — 깨질 수 있음');
      if(!String(o.text||'').trim())warn('blank','비어 있는 문구');
    }
    if(o.stroke&&positive(o.strokeWidth)&&+o.strokeWidth<MIN_STROKE_WIDTH)warn('stroke','얇은 선 — 인쇄 시 끊길 수 있음');
    if(o.opacity!=null&&Number(o.opacity)<.99)warn('opacity','투명도 사용 — 인쇄/후가공에서 다르게 나올 수 있음');
    g=region(o,g,points);
    if(g.width&&g.height){
      if(exceeds(points,g.boundary,false))warn('outside','인쇄 영역 밖 오브젝트 감지','error');
      else if(g.round&&exceeds(points,g.boundary,true))warn('round','원형 인쇄면 모서리 잘림 확인');
      else if(exceeds(points,g.margins,g.round))warn('safe','안전 영역 이탈 가능성');
    }
    if(image(o)&&printW&&printH&&!/^(?:data:image\/svg\+xml)|\.svg(?:[?#]|$)/i.test(o.src||o.getSrc?.()||'')){
      const dpi=Math.min(o.width*25.4/printW,o.height*25.4/printH);
      info.dpi=Math.round(dpi);
      info.fit=Math.min(1,dpi/WARN_EFFECTIVE_DPI);
      if(dpi<MIN_EFFECTIVE_DPI)warn('dpi','인쇄 DPI 부족 (~'+info.dpi+'dpi, 권장 150+)','error');
      else if(dpi<WARN_EFFECTIVE_DPI)warn('dpi','인쇄 DPI 주의 (~'+info.dpi+'dpi)');
    }
    return info;
  }
  function analyzeImageDpi(objects,{widthMm,heightMm,canvasPxW,canvasPxH}={}){
    const g=geometry({width_mm:widthMm,height_mm:heightMm,canvasPxW,canvasPxH});
    const rows=(objects||[]).filter(o=>drawn(o)&&image(o)).map(o=>check(o,g));
    return imageReport(rows);
  }
  function imageReport(rows){
    const details=rows.filter(r=>r.dpi!=null).map(r=>({type:'image',effective_dpi:r.dpi,
      print_mm:{w:+r.printW.toFixed(1),h:+r.printH.toFixed(1)}}));
    const warnings=rows.flatMap(r=>r.issues.filter(i=>i.code==='dpi').map(i=>i.message));
    return {warnings:[...new Set(warnings)].slice(0,6),details,
      min_effective_dpi:details.length?Math.min(...details.map(d=>d.effective_dpi)):null,
      rules:{min_dpi:MIN_EFFECTIVE_DPI,warn_dpi:WARN_EFFECTIVE_DPI}};
  }
  function analyzeCanvasJson(canvasJson,printContext,work){
    if(!canvasJson)return {ok:false,warnings:['디자인 데이터 없음']};
    let data=canvasJson;
    try{if(typeof data==='string')data=JSON.parse(data)}catch{return {ok:false,warnings:['디자인 JSON 파싱 실패']}}
    const parsed=data?.canvas||data||{},objects=Array.isArray(parsed.objects)?parsed.objects.filter(drawn):[];
    const ctx=printContext||data?.print_context;
    const g=geometry({...ctx,canvas_px_w:ctx?.canvas_px_w||ctx?.canvasPxW||parsed.width||(ctx?.width_mm?640:0),
      canvas_px_h:ctx?.canvas_px_h||ctx?.canvasPxH||parsed.height||(ctx?.height_mm?420:0)},work||data?.work_zone);
    const rows=objects.map(obj=>check(obj,g));
    const warnings=rows.flatMap(r=>r.issues.map(i=>i.message));
    if(!objects.length)warnings.push('편집 객체 없음 — 빈 디자인');
    if(!g.px&&objects.some(o=>image(o)&&!/^data:image\/svg\+xml|\.svg(?:[?#]|$)/i.test(o.src||'')&&o.width&&o.scaleX&&o.width*Math.abs(o.scaleX)<200))
      warnings.push('이미지 해상도 낮음 — 확대 시 흐릿할 수 있음');
    const dpi=imageReport(rows);
    return {ok:!warnings.length,warnings:[...new Set(warnings)].slice(0,10),checked_at:new Date().toISOString(),
      dpi:dpi.details.length?dpi:undefined,rules:{min_font_px:MIN_FONT_SIZE_PX,min_stroke:MIN_STROKE_WIDTH,min_dpi:MIN_EFFECTIVE_DPI}};
  }
  // Keep editable text separate from its print contours. Position, scale, rotation,
  // colour and mirroring are applied by each exporter after local shaping.
  function glyphKey(o){
    return JSON.stringify([o.type,o.text,o.fontFamily,o.fontSize,o.fontStyle,o.fontWeight,o.lineHeight,
      o.textAlign,o.charSpacing,o.direction,o.width,o.height,o.underline,o.overline,o.linethrough,
      o.splitByGrapheme,o.deltaY,o.strokeWidth,o.strokeUniform,o.styles]);
  }
  function printGlyph(o){
    const g=o.mbPrintGlyph;
    if(!g)return null;
    const invalid=()=>{throw Error('문자 윤곽이 원문과 맞지 않습니다. 도안을 다시 저장해 주세요.');};
    if(!text(o)||g.v!==1||g.key!==glyphKey(o)||!Array.isArray(g.paths)||!g.paths.length||g.paths.length>1801||
       ![g.w,g.h].every(n=>Number.isInteger(n)&&n>0&&n<=1600)||
       ![g.sx,g.sy].every(n=>Number.isFinite(n)&&n>=.5&&n<=64))invalid();
    let n=0;
    for(const loop of g.paths){
      if(!Array.isArray(loop)||loop.length<3||(n+=loop.length)>24000)invalid();
      for(const pair of loop){
        if(!Array.isArray(pair)||pair.length!==2||!pair.every(Number.isInteger)
          ||pair[0]<0||pair[0]>g.w||pair[1]<0||pair[1]>g.h)invalid();
      }
    }
    return g;
  }
  function glyphStatus(canvas){
    const stats={outlined:0,editable:0,captured:0,missing:0,invalid:0};
    for(const o of Array.isArray(canvas?.objects)?canvas.objects:[]){
      if(!drawn(o))continue;
      if(o.mbTextSource&&String(o.type).toLowerCase()==='path')stats.outlined++;
      if(!text(o)||!String(o.text||'').trim())continue;
      stats.editable++;
      try{if(printGlyph(o))stats.captured++;else stats.missing++;}
      catch{stats.invalid++;}
    }
    return stats;
  }
  return {glyphKey,printGlyph,glyphStatus,check,geometry,corners,region,drawn,analyzeCanvasJson,analyzeImageDpi,MIN_EFFECTIVE_DPI,WARN_EFFECTIVE_DPI};
});
