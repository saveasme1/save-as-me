(()=>{
const $=s=>document.querySelector(s),art=$('.art10'),play=$('#play10'),root=$('#chain10'),buttons=Array.from(root.children)
if(!matchMedia('(max-width: 1000px), (pointer:coarse)').matches&&!navigator.connection?.saveData){
 const js=document.createElement('script');js.src='journey15.js';document.head.append(js);return
}
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const keys=[0, 2.15, 5.6, 9.9, 14.5, 19.4, 27, 32],stop=[0.65, 4.55, 8.22, 12.38, 17.6, 23.32, 29.58]
const text=["유자 탄산음료 한 캔에서 시작합니다.", "여섯 캔에 꼭 맞는 상자를 설계합니다.", "유자의 향과 탄산의 청량감을 보여줍니다.", "자사몰에서 절약한 수수료를 물류비로 돌립니다.", "영상 하나를 여러 채널에 한 번에 보냅니다.", "주문이 들어오면 물류센터로 자동 전달됩니다.", "재고가 부족해지기 전에 발주를 준비합니다."]
const v=document.createElement('video')
v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.setAttribute('aria-hidden','true');v.poster='assets/lite/flow11.jpg'
v.disablePictureInPicture=true
let running=!motion.matches&&!navigator.connection?.saveData,seen=true,current=-1,forced=null
v.preload=running?'auto':'none';v.src='assets/lite/flow15.mp4'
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
const ends=[1.66,5.31,9.21,13.74,18.65,25.45,29.86]
function sync(){
 if(forced!=null&&running&&!v.seeking&&v.currentTime>=ends[forced]){running=false;run()}
 let t=v.currentTime||0,i=0
 while(i<6&&t>=keys[i+1])i++
 show(forced??i);root.style.setProperty('--pos',100*t/32+'%')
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
function startAt(){
 if(forced===null)return
 v.currentTime=running?keys[forced]+.025:stop[forced];run()
}
buttons.forEach((b,i)=>b.onclick=()=>{
 forced=i;running=!motion.matches&&!navigator.connection?.saveData;show(i)
 if(v.readyState>=1)startAt();else{v.preload='auto';v.load()}
})
v.addEventListener('loadedmetadata',startAt)
v.addEventListener('timeupdate',sync)
v.addEventListener('error',()=>{running=false;state();play.hidden=true})
play.onclick=()=>{forced=null;running=!running;run()}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(art)
document.addEventListener('visibilitychange',run)
motion.onchange=()=>{if(motion.matches){running=false;run()}}
show(0);run()
})()
