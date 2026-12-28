function wireVideos12(root=document){
 for(const v of root.querySelectorAll('video[data-controls]')){
  if(v.dataset.wired)continue
  v.dataset.wired='1'
  const box=document.createElement('div'),bar=document.createElement('div')
  box.className='watch12';bar.className='bar12'
  bar.innerHTML='<button type="button" aria-label="재생">▶</button><input type="range" aria-label="재생 위치" min="0" max="1000" value="0"><span>0:00</span><button type="button" aria-label="전체 화면">⛶</button>'
  v.before(box);box.append(v,bar)
  const [toggle,full]=bar.querySelectorAll('button'),range=bar.querySelector('input'),stamp=bar.querySelector('span')
  function redraw(){
   const sec=Math.floor(v.currentTime||0)
   stamp.textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
   range.disabled=!Number.isFinite(v.duration)||v.duration<=0
   if(!range.disabled)range.value=Math.round(v.currentTime/v.duration*1000)
   toggle.textContent=v.paused?'▶':'Ⅱ';toggle.setAttribute('aria-label',v.paused?'재생':'일시 정지')
  }
  function fail(){
   if(box.querySelector('.open12'))return
   const a=document.createElement('a');a.href=v.currentSrc||v.src||v.querySelector('source')?.src;a.textContent='영상 파일 열기 ↗';a.className='open12';box.append(a)
  }
  for(const evt of ['play','pause','durationchange','loadedmetadata','timeupdate','ended'])v.addEventListener(evt,redraw)
  v.addEventListener('error',fail)
  toggle.onclick=v.onclick=()=>v.paused?v.play().catch(fail):v.pause()
  range.oninput=()=>{if(!range.disabled)v.currentTime=v.duration*range.value/1000}
  full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(box.requestFullscreen&&document.fullscreenEnabled)await box.requestFullscreen();else if(v.webkitEnterFullscreen)v.webkitEnterFullscreen();else window.open(v.currentSrc,'_blank','noopener')}catch{fail()}}
  redraw();if(v.error)fail()
 }
}
wireVideos12()
