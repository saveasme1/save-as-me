(()=>{
 const work=document.querySelector('#work')
 if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches&&!navigator.connection?.saveData){
  for(const card of work.querySelectorAll('[data-reel]')){
   let player
   function start(){
    if(!player){
     player=document.createElement('video');player.muted=true;player.loop=true;player.playsInline=true;player.preload='none';player.setAttribute('aria-hidden','true')
     player.src='assets/lite/'+card.dataset.reel+'.mp4'
     player.onplaying=()=>player.classList.add('live14')
     card.querySelector('.scMedia14').append(player)
    }
    player.play().catch(()=>{})
   }
   function stop(){if(player){player.pause();player.classList.remove('live14')}}
   card.addEventListener('mouseenter',start);card.addEventListener('mouseleave',stop)
   card.addEventListener('focus',start);card.addEventListener('blur',stop)
   new IntersectionObserver(([e])=>{if(!e.isIntersecting)stop()}).observe(card)
  }
 }
 if(location.hash==='#skills')document.querySelector('#services')?.scrollIntoView()
})()
