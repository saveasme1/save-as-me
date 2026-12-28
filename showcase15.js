(()=>{
 const work=document.querySelector('#work')
 const groups=[...work.querySelectorAll('[data-collection]')]
 const choices=[...work.querySelectorAll('[data-choose]')]
 function filter(key){
  choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.choose===key))
  groups.forEach(g=>g.hidden=key!=='all'&&key!==g.dataset.collection)
 }
 choices.forEach(b=>b.onclick=()=>filter(b.dataset.choose))
 window.addEventListener('hashchange',()=>{if(['#deep','#stores','#work','#experiments'].includes(location.hash)){filter('all');document.querySelector(location.hash)?.scrollIntoView()}});function reset(e){if(e.target.closest('a[href="#work"]'))filter('all')}
 document.addEventListener('click',reset)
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
