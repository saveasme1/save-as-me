(()=>{
const box=document.querySelector('.sample')
box.insertAdjacentHTML('afterbegin',`<div class="pick23"><button aria-pressed="true">입체로 보기</button><button aria-pressed="false">색지 사진</button></div>
<div class="cube23"><div class="view23" tabindex="0" role="img" aria-label="상자 입체 모형. 좌우로 끌거나 방향키를 눌러 회전합니다.">
<div class="floor23"></div><div class="model23"><div class="base23"></div><div class="cap23"></div></div><span>FOLD　/　STRUCTURE</span></div>
<div class="controls23"><button type="button" aria-label="왼쪽으로 회전">↶</button><button type="button" aria-label="오른쪽으로 회전">↷</button><button type="button" aria-pressed="false">뚜껑 열기</button><button type="button">처음 각도</button></div></div>`)
const get=s=>box.querySelector(s),v=get('.view23'),object=get('.model23'),photo=get('img'),c=get('.cube23')
const [left,right,lid,reset]=box.querySelectorAll('.controls23 button')
const [front,still]=box.querySelectorAll('.pick23 button')
photo.hidden=true
let turn=-32,pitch=26,open=false
function face(parent,width,height,transform,brightness,top=false){
 const el=document.createElement('div')
 el.style.cssText='position:absolute;display:grid;place-items:center;width:'+width+'px;height:'+height+'px;left:'+(-width/2)+'px;top:'+(-height/2)+'px;transform:'+transform+';background:var(--paper);filter:brightness('+brightness+');border:1px solid #0000000d'
 if(top){const b=document.createElement('b');b.textContent='FOLD / 03';b.style.cssText='font:700 '+Math.min(width/7,height*.54)+'px Arial;white-space:nowrap;color:var(--foil);text-shadow:var(--press)';el.append(b)}
 parent.append(el)
}
function make(node,w,d,h,cover){
 node.replaceChildren()
 face(node,w,h,'translateZ('+d/2+'px)',.92)
 face(node,w,h,'rotateY(180deg) translateZ('+d/2+'px)',.83)
 for(const k of [-1,1])face(node,d,h,'rotateY('+k*90+'deg) translateZ('+w/2+'px)',k===1?.72:.79)
 if(cover)face(node,w,d,'rotateX(90deg) translateZ('+h/2+'px)',1.09,true)
 else face(node,w,d,'rotateX(90deg) translateZ('+(-h/2)+'px)',.61)
}
function render(){
 if(!c.offsetWidth)return
 const [x,y,z]=Array.from(form.querySelectorAll('input'),e=>Math.min(+e.max,Math.max(+e.min,+e.value)))
 const angle=pitch*Math.PI/180,diagonal=Math.hypot(x,y),rise=Math.max(z*.12,Math.min(x,y)*.09),gap=open?Math.min(100,diagonal*.33):0
 const size=Math.min(v.clientWidth*.74/diagonal,v.clientHeight*.68/((z+rise+gap)*Math.cos(angle)+diagonal*Math.sin(angle)))
 const w=x*size,d=y*size,h=z*size,r=rise*size
 const color=['#26a480','#5079ff','#ff7048'][document.getElementById('color').selectedIndex],finish=document.getElementById('finish').selectedIndex
 object.style.setProperty('--paper',color)
 object.style.setProperty('--foil',['white','#d1d5de',color][finish])
 object.style.setProperty('--press',['none','0 1px 1px #2229,0 -1px white','0 1px 1px #fff9,0 -1px #0006'][finish])
 object.style.transform='translateY('+(gap*size*.43)+'px) rotateX('+(-pitch)+'deg) rotateY('+turn+'deg)'
 make(get('.base23'),w,d,h,false);make(get('.cap23'),w+3,d+3,r,true)
 get('.cap23').style.transform='translateY('+(-h*.5+r*.18-gap*size)+'px)'
 get('.floor23').style.transform='translate(-50%,'+(h*.45+gap*size*.43)+'px)';get('.floor23').style.width=diagonal*size*.86+'px'
 v.setAttribute('aria-label','상자 '+[x,y,z].join(' × ')+'mm. 좌우로 끌거나 방향키로 회전합니다.')
}
function rotate(delta){turn+=delta;render()}
left.onclick=()=>rotate(-30);right.onclick=()=>rotate(30)
reset.onclick=()=>{turn=-32;pitch=26;render()}
lid.onclick=()=>{open=!open;lid.textContent=open?'뚜껑 닫기':'뚜껑 열기';lid.setAttribute('aria-pressed',open);render()}
function switchTo(flat){
 photo.hidden=!flat;c.hidden=flat;front.setAttribute('aria-pressed',!flat);still.setAttribute('aria-pressed',flat);if(!flat)render()
}
front.onclick=()=>switchTo(false);still.onclick=()=>switchTo(true)
let start=0,angle=0,pointer=null
v.onpointerdown=e=>{pointer=e.pointerId;start=e.clientX;angle=turn;v.setPointerCapture(e.pointerId)}
v.onpointermove=e=>{if(e.pointerId===pointer){turn=angle+(e.clientX-start)*.67;object.style.transform=object.style.transform.replace(/rotateY\([^)]+\)/,'rotateY('+turn+'deg)')}}
v.onpointerup=v.onpointercancel=()=>pointer=null
v.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();if(e.key==='ArrowLeft'||e.key==='ArrowRight')rotate(e.key==='ArrowLeft'?-15:15);else{pitch=Math.max(8,Math.min(77,pitch+(e.key==='ArrowUp'?6:-6)));render()}}}
form.addEventListener('input',render);new ResizeObserver(render).observe(v);render()
})()
