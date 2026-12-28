function bundle23(){
 const combos=[[0,1,3],[6,5,4],[2,4,1],[8,3,5,1]],labels=['첫 출근','공부할 때','책상 정리','기록 습관']
 let budget=25000,ids=new Set(combos[0])
 main.innerHTML=`<section class="kit23"><a href="#list">← 전체 상품</a><h2>나만의 문구 세트</h2><p>추천 조합에서 시작하거나 하나씩 직접 담으세요. 예산은 배송비를 뺀 상품 금액 기준이에요.</p><div class="combos23">${labels.map(x=>`<button>${x}</button>`).join('')}</div><div class="buildKit23"><div class="pieces23">${goods.map(([name,price],i)=>`<button data-piece="${i}">${image(i)}<b>${name}</b><span>${won(price)}</span></button>`).join('')}</div><aside><label>예산 <select>${[15000,20000,25000,30000,50000].map(n=>`<option value="${n}">${won(n)}</option>`).join('')}</select></label><div id="chosen23"></div><div class="meterKit23"><i></i></div><p aria-live="polite"></p><div class="buy"><button id="kitReset23">비우기</button><button class="go">한 번에 담기</button></div></aside></div></section>`
 const sel=q('.kit23 select'),msg=q('.kit23 aside p')
 sel.value=budget
 function update(){
  const sum=Array.from(ids).reduce((n,i)=>n+goods[i][1],0)
  main.querySelectorAll('[data-piece]').forEach((b,i)=>b.setAttribute('aria-pressed',ids.has(i)))
  main.querySelectorAll('.combos23 button').forEach((b,i)=>b.setAttribute('aria-pressed',ids.size===combos[i].length&&combos[i].every(n=>ids.has(n))))
  q('#chosen23').innerHTML=Array.from(ids).map(i=>`<div><span>${goods[i][0]}</span><button aria-label="${goods[i][0]} 빼기" data-remove="${i}">×</button></div>`).join('')||'원하는 상품을 선택하세요.'
  main.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{ids.delete(+b.dataset.remove);update()})
  q('.meterKit23 i').style.cssText='width:'+Math.min(100,100*sum/budget)+'%;background:'+(budget<sum?'#c23b23':'#2349ce')
  msg.textContent=ids.size+'종 · '+won(sum)+'　'+won(Math.abs(budget-sum))+(sum>budget?' 초과':' 남음')
  q('.kit23 .go').disabled=ids.size===0
 }
 sel.onchange=()=>{budget=+sel.value;update()}
 main.querySelectorAll('.combos23 button').forEach((b,i)=>b.onclick=()=>{ids=new Set(combos[i]);update()})
 main.querySelectorAll('[data-piece]').forEach((b,i)=>b.onclick=()=>{if(ids.has(i))ids.delete(i);else ids.add(i);update()})
 q('#kitReset23').onclick=()=>{ids.clear();update()}
 q('.kit23 .go').onclick=()=>{
  if([...ids].some(i=>bag[i]>=99)){msg.textContent='한 상품은 99개까지 담을 수 있어요.';return}
  for(const i of ids)bag[i]=(bag[i]||0)+1
  save();location.hash='bag'
 }
 update()
}
