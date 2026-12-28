(()=>{
 const $=s=>document.querySelector(s), rows=[...document.querySelectorAll('.publish-check')],fire=$('#fire15'),status=$('#status15'),initial=status.textContent
 const movie=$('.film15 video'),toggle=$('.film15 button')
 let timer
 toggle.onclick=()=>movie.paused?movie.play().catch(()=>{}):movie.pause()
 movie.onplay=()=>{toggle.textContent='Ⅱ';toggle.ariaLabel='영상 일시 정지'}
 movie.onpause=()=>{toggle.textContent='▶';toggle.ariaLabel='영상 재생'}
 new IntersectionObserver(([e])=>{if(!e.isIntersecting)movie.pause()}).observe(movie)
 const picked=()=>rows.filter(r=>r.querySelector('input').checked)
 function reset(){
  clearTimeout(timer)
  for(const row of rows){row.parentNode.classList.remove('sent15');row.querySelector('em').textContent=row.querySelector('input').checked?'선택됨':'제외'}
  const n=picked().length
  fire.disabled=!n;fire.textContent=n?n+'개 채널에 '+(n>1?'한 번에 ':'')+'배포':'채널을 선택하세요'
  status.textContent=initial
 }

 fire.onclick=()=>{
  const targets=picked();if(!targets.length)return
  if(fire.dataset.done){delete fire.dataset.done;reset();return}
  fire.disabled=true;fire.textContent='배포 요청 중…'
  status.textContent='배포 체험 · 영상 하나를 선택한 채널에 동시에 보냅니다.'
  targets.forEach(r=>r.querySelector('em').textContent='전송 중')
  timer=setTimeout(()=>{
   targets.forEach(r=>{r.parentNode.classList.add('sent15');r.querySelector('em').textContent='✓ 요청 완료'})
   status.textContent='체험 완료 · '+targets.map(r=>r.querySelector('b').textContent).join(', ')+'에 발행을 요청하는 과정입니다. 실제 영상은 게시되지 않았습니다.'
   fire.textContent='다시 체험하기';fire.dataset.done='1';fire.disabled=false
  },700)
 }
 rows.forEach(r=>r.onchange=()=>{delete fire.dataset.done;reset()})
 const modes=[...document.querySelectorAll('[data-ship]')]
 const copy=[['오늘 결제','오늘 출고','내일 도착','마감 전에 결제한 주문을 당일 출고해 다음 날 받는 방식입니다.'],['저녁 결제','야간 출고','새벽 도착','새벽 배송 권역이라면 야간 출고가 가능한 센터에서 새벽 배송 노선으로 보냅니다.'],['토요일 결제','토요일 출고','일요일 도착','토요일에 접수한 주문을 주말에도 운영하는 센터가 받아 일요일 배송 노선으로 보냅니다.']]
 modes.forEach((btn,i)=>btn.onclick=()=>{
  modes.forEach(b=>b.setAttribute('aria-pressed',b===btn))
  document.querySelectorAll('.dispatch15 b').forEach((b,j)=>b.textContent=copy[i][j])
  $('#shipNote15').textContent=copy[i][3]
 })
 modes[0].click()
})()
