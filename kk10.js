(()=>{
const grid=document.querySelector('#plates10'),buttons=[...document.querySelectorAll('.eat10 button')],more=document.querySelector('#more10'),modal=document.querySelector('dialog')
const groups=[[6,19,17,11,2,29,9,1,3,4,5,7,8,10,12,13,14,15,16,18,20,22,23,33],[60,44,50,48,58,40,41,49,43],[31,21,39,45,24,28,25,26,27,30,32,34,35,36,37,38,42,46,47,51,52,53,54,55,56,57,59]]
let list,cursor
function show(){for(const id of list.slice(cursor,cursor+6)){const b=document.createElement('button');b.innerHTML='<img loading="lazy" src="assets/food/'+id+'.jpeg" alt="'+buttons[groups.indexOf(list)].textContent+' 사진 '+(cursor+1)+' 확대">';b.onclick=()=>{modal.querySelector('img').src=b.firstChild.src;modal.showModal()};grid.append(b);cursor++}more.hidden=cursor>=list.length;more.textContent='사진 더 보기　'+cursor+' / '+list.length+'　＋'}
buttons.forEach((b,i)=>{b.textContent+=' '+groups[i].length+'장';b.onclick=()=>{buttons.forEach(a=>a.setAttribute('aria-pressed',a===b));list=groups[i];cursor=0;grid.replaceChildren();show()}})
more.onclick=show;modal.onclick=()=>modal.close();buttons[0].click()
})()
