
for(const wrap of document.querySelectorAll('.clip15')){
 const v=wrap.querySelector('video'),b=wrap.querySelector('button')
 let auto=!matchMedia('(prefers-reduced-motion:reduce)').matches&&!navigator.connection?.saveData
 const start=()=>{if(!v.src)v.src=v.dataset.src;v.play().catch(()=>{})}
 v.onplaying=()=>{wrap.classList.add('played15');b.textContent='Ⅱ';b.ariaLabel='영상 일시 정지'}
 v.onpause=()=>{b.textContent='▶';b.ariaLabel='영상 재생'}
 v.onerror=()=>{wrap.classList.remove('played15');b.hidden=true}
 b.onclick=()=>{auto=v.paused;if(auto)start();else v.pause()}
 new IntersectionObserver(([entry])=>{if(entry.isIntersecting&&auto)start();else v.pause()}).observe(wrap)
}
