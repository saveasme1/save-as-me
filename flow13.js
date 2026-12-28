(()=>{
const $=s=>document.querySelector(s),art=$('.art10'),play=$('#play10'),root=$('#chain10'),buttons=Array.from(root.children)
if(!matchMedia('(max-width: 1000px), (pointer:coarse)').matches&&!navigator.connection?.saveData){
 const js=document.createElement('script');js.src='journey11.js';document.head.append(js);return
}
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const keys=[0,2.15,5.6,8.1,10.9,13.35,19.95,24],stop=[.65,4.55,7.32,10.14,12.16,17.55,21.66]
const text=['유자 탄산음료 한 캔에서 시작합니다.','여섯 캔이 들어갈 상자를 디자인합니다.','용량과 포장 구성을 사진으로 보여줍니다.','맛과 수량을 고르면 가격이 바로 보입니다.','짧은 영상에서 상품 페이지로 연결합니다.','주문이 들어오면 물류센터에 전달합니다.','남은 재고를 보고 발주 시점을 정합니다.']
const v=document.createElement('video')
v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.setAttribute('aria-hidden','true');v.poster='assets/lite/flow11.jpg'
v.disablePictureInPicture=true
let running=!motion.matches&&!navigator.connection?.saveData,seen=true,current=-1,forced=null
v.preload=running?'auto':'none';v.src='assets/lite/flow11.mp4'
art.replaceChildren(v)
function size13(){
 const width=Math.floor(Math.min(art.clientWidth,art.clientHeight*1.6)/8)*8
 v.style.width=width+'px';v.style.height=(width*.625)+'px'
}
size13();new ResizeObserver(size13).observe(art)
function show(i){
 if(i===current)return
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#step10').textContent=text[i];current=i
}
function sync(){
 let t=v.currentTime||0,i=0
 while(i<6&&t>=keys[i+1])i++
 show(forced??i);root.style.setProperty('--pos',100*t/24+'%')
}
function state(){
 play.textContent=running?'Ⅱ':'▶'
 play.setAttribute('aria-label',running?'영상 일시 정지':'영상 재생')
}
function run(){
 state()
 if(!seen||!running||document.hidden){v.pause();return}
 v.play().catch(e=>{if(e.name!=='AbortError'&&seen&&!document.hidden){running=false;state()}})
}
buttons.forEach((b,i)=>b.onclick=()=>{
 forced=i;running=false;run();show(i)
 if(v.readyState>=1)v.currentTime=stop[i];else{v.preload='auto';v.load()}
})
v.addEventListener('loadedmetadata',()=>{if(forced!=null)v.currentTime=stop[forced]})
v.addEventListener('timeupdate',sync)
v.addEventListener('error',()=>{running=false;state();play.hidden=true})
play.onclick=()=>{forced=null;running=!running;run()}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(art)
document.addEventListener('visibilitychange',run)
motion.onchange=()=>{if(motion.matches){running=false;run()}}
show(0);run()
})()
