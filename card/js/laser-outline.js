/* Shared deterministic laser image processing. No DOM or network dependencies. */
(function(root, factory) {
  if (typeof module==='object' && module.exports && typeof window==='undefined') module.exports=factory();
  else root.MbLaserOutline=factory();
})(typeof window!=='undefined'?window:null,function() {
  'use strict';

  function simplify(points,tolerance) {
    const last=points.length-1, keep=new Uint8Array(last+1), stack=[0,last];
    keep[0]=keep[last]=1;
    while(stack.length) {
      const b=stack.pop(),a=stack.pop();
      const [x,y]=points[a],dx=points[b][0]-x,dy=points[b][1]-y,len=dx*dx+dy*dy;
      let best=tolerance*tolerance, index=-1;
      for(let i=a+1;i<b;i++) {
        const u=points[i][0]-x,v=points[i][1]-y;
        const t=len?Math.min(1,Math.max(0,(u*dx+v*dy)/len)):0;
        const d=(u-t*dx)**2+(v-t*dy)**2;
        if(d>best){best=d;index=i;}
      }
      if(index>=0){keep[index]=1;stack.push(a,index,index,b);}
    }
    return points.filter((_,i)=>keep[i] && i!==last);
  }

  const clamp=(v,min,max)=>Math.min(max,Math.max(min,Math.round(Number(v)||0)));
  function settings(s) {
    s=s||{};
    return { brightness:clamp(s.brightness,-100,100), contrast:clamp(s.contrast,-100,100),
      sharpen:clamp(s.sharpen,0,100), invert:s.invert===true, paper:s.paper===true,
      dot:['jarvis','floyd','atkinson','bayer','stucki','sierra'].includes(s.dot)?s.dot:'jarvis',
      grain:clamp(s.grain,1,6), dust:clamp(s.dust,0,100), smooth:clamp(s.smooth,0,100) };
  }

  // Entries are x offset, y offset and fraction of the quantization error.
  const kernels={
    floyd:[16,[1,0,7],[-1,1,3],[0,1,5],[1,1,1]],
    atkinson:[8,[1,0,1],[2,0,1],[-1,1,1],[0,1,1],[1,1,1],[0,2,1]],
    jarvis:[48,[1,0,7],[2,0,5],[-2,1,3],[-1,1,5],[0,1,7],[1,1,5],[2,1,3],[-2,2,1],[-1,2,3],[0,2,5],[1,2,3],[2,2,1]],
    stucki:[42,[1,0,8],[2,0,4],[-2,1,2],[-1,1,4],[0,1,8],[1,1,4],[2,1,2],[-2,2,1],[-1,2,2],[0,2,4],[1,2,2],[2,2,1]],
    sierra:[32,[1,0,5],[2,0,3],[-2,1,2],[-1,1,4],[0,1,5],[1,1,4],[2,1,2],[-1,2,2],[0,2,3],[1,2,2]]
  };
  const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

  // Black ink on transparent pixels. Identical alpha values drive the proof and the production PNG.
  function bitmap(data,width,height,level,style,options,ink) {
    const s=settings(options), dots=style==='dots', gray=style==='gray';
    const step=dots?s.grain:1, w=Math.ceil(width/step),h=Math.ceil(height/step);
    const gain=s.contrast>0 ? 1+s.contrast/30 : 1+s.contrast/100;
    const kernel=kernels[s.dot], errors=dots?new Float32Array(w*3):null;
    const light=i=>(data[i]*299+data[i+1]*587+data[i+2]*114)/1000;
    const source=s.sharpen?new Uint8Array(data):data;
    const luminance=i=>(299*source[i]+587*source[i+1]+114*source[i+2])/1000;
    const tint=ink==='#462914';
    let count=0;
    for(let y=0;y<h;y++) {
      if (dots) errors.fill(0,((y+2)%3)*w,((y+2)%3+1)*w);
      for(let x=0;x<w;x++) {
        const x0=x*step,y0=y*step,x1=Math.min(width,x0+step),y1=Math.min(height,y0+step);
        let sum=0,valid=0;
        for(let yy=y0;yy<y1;yy++) for(let xx=x0;xx<x1;xx++) {
          const i=(yy*width+xx)*4,a=data[i+3];
          if (!a) continue;
          let l=light(i);
          if(s.paper && Math.min(data[i],data[i+1],data[i+2])>=235) {data[i+3]=0;continue;}
          if (s.sharpen && xx && yy && xx<width-1 && yy<height-1) {
            const avg=(luminance(i-4)+luminance(i+4)+luminance(i-width*4)+luminance(i+width*4))/4;
            l+=(l-avg)*s.sharpen*.04;
          }
          if (s.invert) l=255-l;
          l=Math.max(0,Math.min(255,(l-127.5)*gain+127.5+s.brightness*1.8));
          sum+=(255-l)*a/255;valid++;
        }
        let density=valid?sum/valid:0;
        if (dots && valid) {
          if (kernel) {
            const v=density+errors[(y%3)*w+x];
            density=v>=127.5?255:0;
            const error=(v-density)/kernel[0];
            for(let k=1;k<kernel.length;k++){
              const a=kernel[k],nx=x+a[0];
              if(nx>=0&&nx<w)errors[((y+a[1])%3)*w+nx]+=error*a[2];
            }
          } else density=density>(bayer[(y%4)*4+x%4]+.5)*255/16?255:0;
        } else if(!gray) density=density>255-level?255:0;
        const alpha=Math.round(density);
        for(let yy=y0;yy<y1;yy++)for(let xx=x0;xx<x1;xx++){
          const i=(yy*width+xx)*4;
          data[i]=tint?70:0;data[i+1]=tint?41:0;data[i+2]=tint?20:0;
          data[i+3]=data[i+3]?alpha:0;
          if(data[i+3])count++;
        }
      }
    }
    return count;
  }
  function trace(data,width,height,level,options) {
    const tuning=settings(options);
    const step=Math.max(1,Math.ceil(Math.max(width,height)/1600));
    const w=Math.ceil(width/step),h=Math.ceil(height/step);
    const bins=new Map();
    let clear=0,total=0;
    function edge(i) {
      total++;
      if(data[i+3]<48){clear++;return;}
      const key=(data[i]>>5)*64+(data[i+1]>>5)*8+(data[i+2]>>5);
      const bin=bins.get(key)||[0,0,0,0];
      bin[0]++;bin[1]+=data[i];bin[2]+=data[i+1];bin[3]+=data[i+2];
      bins.set(key,bin);
    }
    for(let x=0;x<width;x+=step){edge(x*4);edge(((height-1)*width+x)*4);}
    for(let y=0;y<height;y+=step){edge(y*width*4);edge((y*width+width-1)*4);}
    const alpha=clear>total*.3;
    const [votes,r,g,b]=[...bins.values()].sort((a,b)=>b[0]-a[0])[0]||[1,0,0,0];
    const uniform=votes>=total*.47;
    const contrast=Math.max(5,(255-level)*.42);
    const stride=w+2, mask=new Uint8Array(stride*(h+2));
    let area=0;
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
      const i=4*(Math.min(height-1,Math.floor((y+.5)*height/h))*width+Math.min(width-1,Math.floor((x+.5)*width/w)));
      const a=data[i+3],red=data[i],green=data[i+1],blue=data[i+2];
      const light=(299*red+587*green+114*blue)/1000;
      const mark=alpha ? a>255-level : (a>32 && (uniform ?
        Math.max(Math.abs(red-r/votes),Math.abs(green-g/votes),Math.abs(blue-b/votes))*a>contrast*255 :
        (255-light)*a>(255-level)*255));
      if(mark){mask[(y+1)*stride+x+1]=1;area++;}
    }
    if(!area || area>=w*h*.98) return {w,h,paths:[]};
    // Directed pixel-cell edges trace holes and disjoint islands without a fill pass.
    const turns=new Uint8Array(stride*(h+2)), delta=[1,stride,-1,-stride];
    const starts=[];
    function add(v,d){
      if(starts.length>=130000) throw Error('complex');
      turns[v]|=1<<d;
      starts.push(v*4+d);
    }
    for(let y=1;y<=h;y++) for(let x=1;x<=w;x++) {
      const v=y*stride+x;
      if(!mask[v]) continue;
      if(!mask[v-stride]) add(v,0);
      if(!mask[v+1]) add(v+1,1);
      if(!mask[v+stride]) add(v+stride+1,2);
      if(!mask[v-1]) add(v+stride,3);
    }
    const paths=[];
    let count=0;
    for(const code of starts) {
      const start=code>>2;
      let v=start,d=code&3;
      if(!(turns[v]&(1<<d))) continue;
      const points=[];
      let twice=0;
      do {
        const x=v%stride-1,y=Math.floor(v/stride)-1;
        points.push([x,y]);
        turns[v]&=~(1<<d);
        v+=delta[d];
        twice+=d===0?-y:d===1?x:d===2?y:-x;
        if(v===start) break;
        const next=[(d+1)%4,d,(d+3)%4].find(k=>turns[v]&(1<<k));
        if(next===undefined || points.length>24000) throw Error('complex');
        d=next;
      } while(true);
      if(Math.abs(twice)<Math.max(4,w*h*(.000008+.00000015*tuning.dust*tuning.dust))) continue;
      points.push(points[0]);
      const path=simplify(points,.72+tuning.smooth*.035);
      if(path.length<3) continue;
      count+=path.length;
      if(count>24000 || paths.length>1800) throw Error('complex');
      paths.push(path);
    }
    return {w,h,paths};
  }

  function render(ctx,pixels,level,style,color,options) {
    const {data,width,height}=pixels;
    if(style==='outline') {
      const result=trace(data,width,height,level,options);
      ctx.clearRect(0,0,width,height);
      ctx.strokeStyle=color;
      ctx.lineJoin='round';
      ctx.lineWidth=Math.max(1,Math.max(width,height)/320);
      ctx.beginPath();
      for(const path of result.paths) {
        path.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*width/result.w,y*height/result.h));
        ctx.closePath();
      }
      ctx.stroke();
      return result.paths.length;
    }
    const count=bitmap(data,width,height,level,style,options,color);
    ctx.putImageData(pixels,0,0);
    return count;
  }
  return {trace,render,settings,bitmap};
});

if (typeof window !== 'undefined') {
  // Changes affect the Fabric view immediately. Only Done writes the draft to history.
  window.MbLaserStudio=function({items,index,palette,selection,material,hit,render,finish}){
    const d=document.createElement('dialog');
    d.className='mb-ls';
    d.setAttribute('aria-label','각인 설정');
    const draft=items.map(i=>({style:i.style,level:i.level,settings:window.MbLaserOutline.settings(i.settings)}));
    const changed=new Set(),invalid=new Map();
    let current=index,ticket=0,done=false;
    const patterns=[['jarvis','부드럽게'],['floyd','또렷하게'],['atkinson','밝게'],['stucki','섬세하게'],['sierra','고르게'],['bayer','규칙적으로']];
    const range=(key,name,min,max)=>'<label class="ls-slider"><span>'+name+'</span><input type="range" aria-label="'+name+'" min="'+min+'" max="'+max+'" data-param="'+key+'"><output></output></label>';
    d.innerHTML=`
      <div class="ls-bar"><button data-close>취소</button><strong>각인 설정</strong><button data-reset>초기화</button></div>
      <div class="ls-body">
        <div class="ls-work">
          <div class="ls-viewport"><div class="ls-card"><canvas aria-label="현재 도안"></canvas></div></div>
          <div class="ls-base"><div><button data-base="bamboo" aria-pressed="true">밤부</button><button data-base="walnut" aria-pressed="false">월넛</button><button data-base="plain" aria-pressed="false">흰색</button></div>
          <button data-zoom aria-pressed="false">확대</button></div>
        </div>
        <div class="ls-side"><div class="ls-edit">
          <div class="ls-items"></div>
          <div class="ls-section">각인 방식</div>
          <div class="ls-modes">
            <button data-mode="outline"><i>가</i>테두리만</button>
            <button data-mode="fill"><i>가</i>채우기</button>
            <button data-photo><i></i>사진용</button>
          </div>
          <div class="ls-photo"><div class="ls-tabs"><button data-mode="gray">명암 살리기</button><button data-mode="dots">점으로 표현</button></div>
          <div class="ls-dots"><label>점 배열<select aria-label="점 배열">${patterns.map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label>${range('grain','점 크기',1,6)}</div></div>
          <div class="ls-level">${range('level','인식 범위',1,254)}</div>
          <div class="ls-outline">${range('dust','작은 점 제거',0,100)}${range('smooth','선 다듬기',0,100)}</div>
          <div class="ls-tone">${range('brightness','밝기',-100,100)}${range('contrast','대비',-100,100)}${range('sharpen','선명도',0,100)}
          <div class="ls-checks"><label><input type="checkbox" data-param="paper">흰 배경 제외</label><label><input type="checkbox" data-param="invert">명암 반전</label></div></div>
        </div>
        <div class="ls-actions"><div role="status"></div><button data-apply>완료</button></div></div>
      </div>`;
    const $=s=>d.querySelector(s),all=s=>Array.from(d.querySelectorAll(s));
    all('button').forEach(b=>b.type='button');
    const proof=$('canvas'),view=$('.ls-viewport'),card=$('.ls-card');
    const woods={};
    const choices=palette?.colors||[];
    if(choices.length){
      const bar=$('.ls-base div');bar.replaceChildren();
      choices.forEach((c,i)=>{
        const b=document.createElement('button');b.type='button';b.textContent=c.name;b.dataset.base=String(i);
        b.style.setProperty('--swatch',c.hex);b.setAttribute('aria-pressed',String(c.name===selection));bar.appendChild(b);
      });
    }else $('.ls-base div').hidden=true;
    function setWood(key){
      card.dataset.wood=key;
      proof.style.filter=palette?.kind==='metal' && parseInt(choices[+key]?.hex.slice(1,3),16)<90?'brightness(0) invert(1)':palette?.kind==='metal'?'brightness(0)':'none';
      proof.style.mixBlendMode=palette?.kind==='metal'?'normal':'multiply';
      if(key==='plain'){card.style.backgroundImage='none';return;}
      if(!woods[key]) woods[key]=material(choices[+key]).toDataURL('image/jpeg',.9);
      card.style.backgroundImage='url("'+woods[key]+'")';
      card.style.backgroundSize='cover';
    }
    proof.onclick=e=>{
      const r=proof.getBoundingClientRect();
      const i=hit((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
      if(i<0)return;
      const b=all('[data-img]')[i];b.click();
      $('.ls-edit').scrollTop=0;
      b.scrollIntoView({block:'nearest',inline:'nearest'});
    };
    function zoom(enlarge){
      const w=Math.min(view.clientWidth-44,(view.clientHeight-30)*proof.width/proof.height);
      card.style.width=Math.max(1,w)*(enlarge?1.85:1)+'px';
      $('[data-zoom]').setAttribute('aria-pressed',String(enlarge));
      $('[data-zoom]').textContent=enlarge?'전체 보기':'확대';
      view.scrollLeft=(view.scrollWidth-view.clientWidth)/2;
      view.scrollTop=(view.scrollHeight-view.clientHeight)/2;
    }
    function preview(){
      cancelAnimationFrame(ticket);ticket=0;
      let hint="";
      try{
        const message=render(current,draft[current],proof,changed.has(current));
        if(message && message.warning)hint=message.warning;
        if(message && !hint)invalid.set(current,message);else invalid.delete(current);
      }catch(_){invalid.set(current,'도안을 불러오지 못했습니다.');}
      const first=invalid.keys().next().value;
      $('[role=status]').textContent=invalid.get(current)||(invalid.size?items[first].name+' 설정을 확인해 주세요.':hint);
      $('[data-apply]').disabled=!!invalid.size;
      all('[data-img]').forEach((b,i)=>b.classList.toggle('ls-error',invalid.has(i)));
    }
    function display(){
      const o=draft[current],image=items[current].image,photo=['gray','dots'].includes(o.style);
      all('[data-img]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
      all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===o.style)));
      $('[data-photo]').hidden=!image;
      $('[data-photo]').setAttribute('aria-pressed',String(photo));
      $('.ls-photo').hidden=!photo;
      $('.ls-dots').hidden=o.style!=='dots';
      $('.ls-dots select').value=o.settings.dot;
      $('.ls-level').hidden=!image||photo;
      $('.ls-outline').hidden=!image||o.style!=='outline';
      $('.ls-tone').hidden=!image||o.style==='outline';
      const name=o.style==='outline'?'선 인식 범위':'채우는 범위';
      $('.ls-level span').textContent=name;
      $('.ls-level input').setAttribute('aria-label',name);
      all('[data-param]').forEach(el=>{
        const k=el.dataset.param;
        if(el.type==='checkbox')el.checked=o.settings[k];
        else{el.value=k==='level'?o.level:o.settings[k];el.nextElementSibling.textContent=el.value;}
      });
      preview();
    }
    items.forEach((item,i)=>{
      const b=document.createElement('button');b.type='button';b.dataset.img=i;
      b.textContent=item.name;b.title=item.name;
      b.onclick=()=>{if(ticket)preview();current=i;display();};
      $('.ls-items').appendChild(b);
    });
    all('[data-mode],[data-photo]').forEach(b=>b.onclick=()=>{
      if(!b.dataset.mode && !$('.ls-photo').hidden)return;
      draft[current].style=b.dataset.mode||'gray';changed.add(current);display();
    });
    $('.ls-dots select').onchange=e=>{draft[current].settings.dot=e.target.value;changed.add(current);preview();};
    all('[data-param]').forEach(el=>{
      el.oninput=()=>{
        const k=el.dataset.param;
        if(k==='level')draft[current].level=+el.value;
        else draft[current].settings[k]=el.type==='checkbox'?el.checked:+el.value;
        if(el.type==='range')el.nextElementSibling.textContent=el.value;
        changed.add(current);
        if(!ticket)ticket=requestAnimationFrame(preview);
      };
    });
    all('[data-base]').forEach(b=>b.onclick=()=>{
      setWood(b.dataset.base);
      all('[data-base]').forEach(a=>a.setAttribute('aria-pressed',String(a===b)));
    });
    $('[data-zoom]').onclick=e=>zoom(e.currentTarget.getAttribute('aria-pressed')!=='true');
    $('[data-reset]').onclick=()=>{
      draft[current]={style:items[current].image?'outline':'fill',level:150,settings:window.MbLaserOutline.settings()};
      changed.add(current);display();
    };
    $('[data-close]').onclick=()=>d.close();
    $('[data-apply]').onclick=()=>{if(ticket)preview();if(!invalid.size){done=true;d.close();}};
    const resize=()=>zoom($('[data-zoom]').getAttribute('aria-pressed')==='true');
    d.onclose=()=>{
      cancelAnimationFrame(ticket);
      window.removeEventListener('resize',resize);
      d.remove();
      finish(done,draft,changed);
    };
    d.addEventListener('keydown',e=>e.stopPropagation());
    document.body.appendChild(d);
    d.tabIndex=-1;d.style.outline='none';
    d.showModal();d.focus({preventScroll:true});display();resize();setWood(choices.length?String(Math.max(0,choices.findIndex(c=>c.name===selection))):'plain');
    all('[data-img]')[current].scrollIntoView({block:'nearest',inline:'nearest'});
    window.addEventListener('resize',resize);
  };
}
