(()=>{
const $=s=>document.querySelector(s),art=$('.art10'),play=$('#play10'),root=$('#chain10'),buttons=Array.from(root.children)
if(!art.dataset.fallback&&!matchMedia('(max-width: 1000px), (pointer:coarse)').matches&&!navigator.connection?.saveData){
 const js=document.createElement('script');js.src='journey20.js'
 js.onerror=()=>{document.querySelector('.art10').dataset.fallback='true';const backup=document.createElement('script');backup.src='flow20.js?v=23';document.head.append(backup)}
 document.head.append(js);return
}
const motion=matchMedia('(prefers-reduced-motion:reduce)')
const keys=[0, 3, 7.5, 13, 18, 22.5, 28, 37, 44],stop=[1.4, 6.65, 11.7, 16.7, 21.3, 26.5, 35.8, 41.8]
const text=["누가 어떤 순간에 이 제품을 찾을지부터 정합니다.", "제품을 안전하게 지키는 구조에 브랜드의 색과 이야기를 담습니다.", "강점은 사진으로 보여 주고, 검색엔진이 읽을 수 있게 상품 정보를 HTML로 씁니다.", "상품 선택부터 장바구니, 결제까지 우리 브랜드에 맞는 자사몰을 만듭니다.", "자사몰에서 아낀 판매 수수료로 물류 위탁 비용을 충당할 수 있는지 따져 봅니다.", "방향을 정하면 숏폼을 자동으로 만들어 여러 채널에 한 번에 올립니다.", "주문이 들어오면 물류센터에서 포장해 고객의 문 앞까지 보냅니다.", "재고가 떨어질 날을 예측해 거래처별로 발주 요청을 준비합니다."]
const v=document.createElement('video')
v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.setAttribute('aria-hidden','true');v.poster='assets/lite/flow11.jpg'
v.disablePictureInPicture=true
const lowData=navigator.connection?.saveData||['slow-2g','2g'].includes(navigator.connection?.effectiveType)
let running=!motion.matches&&!lowData,seen=true,current=-1,forced=null
v.preload=running?'auto':'none';v.src='assets/lite/flow20.mp4'
const shot=new Image()
shot.alt='';shot.hidden=true
shot.style.cssText='position:absolute;inset:0;margin:auto;object-fit:contain;pointer-events:none;z-index:2'
function still(i){
 shot.src='assets/lite/v20-'+i+'.webp';shot.hidden=false;shot.style.display='block'
 root.style.setProperty('--pos',100*stop[i]/44+'%')
}
function hideShot(){shot.hidden=true;shot.style.display='none'}
art.replaceChildren(v,shot)
if(getComputedStyle(art).position==='static')art.style.position='relative'
function showMovie(){
 if(forced!==null&&(v.currentTime<keys[forced]-.1||v.currentTime>keys[forced+1])){
  if(!v.seeking){running=false;run();still(forced)}
  return
 }
 if(!v.paused&&!v.seeking)hideShot()
}
v.addEventListener('playing',showMovie)
v.addEventListener('seeked',showMovie)

function size13(){
 const width=Math.floor(Math.min(art.clientWidth,art.clientHeight*1.6)/8)*8
 shot.style.width=width+'px';shot.style.height=(width*.625)+'px';v.style.width=width+'px';v.style.height=(width*.625)+'px'
}
size13();new ResizeObserver(size13).observe(art)
function show(i){
 if(i===current)return
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 $('#step10').textContent=text[i];current=i
}
const ends=[2.3, 6.85, 12.05, 17.05, 21.45, 27, 36.1, 42]
function sync(){
 if(!shot.hidden&&(!running||v.seeking))return
 if(forced!=null&&running&&!v.seeking&&v.currentTime>=ends[forced]){running=false;run()}
 let t=v.currentTime||0,i=0
 while(i<7&&t>=keys[i+1])i++
 show(forced??i);root.style.setProperty('--pos',100*t/44+'%')
}
function state(){
 play.textContent=running?'Ⅱ':'▶'
 play.setAttribute('aria-label',running?'영상 일시 정지':'영상 재생')
}
function run(){
 state()
 if(!seen||!running||document.hidden){v.pause();return}
 v.play().catch(e=>{if(e.name!=='AbortError'&&seen&&!document.hidden){running=false;state();still(Math.max(0,current))}})
}
function startAt(){
 if(forced===null)return
 if(!running)return
 v.currentTime=keys[forced]+.025;run()
 const expected=forced
 setTimeout(()=>{if(expected===forced&&running&&!v.seeking)showMovie()},370)
}
buttons.forEach((b,i)=>b.onclick=()=>{
 forced=i;running=!motion.matches&&!lowData;show(i)
 still(i);if(!running||v.error){running=false;run();return}
 if(v.readyState>=1)startAt();else{v.preload='auto';v.load()}
})
v.addEventListener('loadedmetadata',startAt)
v.addEventListener('timeupdate',sync)
v.addEventListener('error',()=>{running=false;state();still(Math.max(0,current));play.hidden=true})
play.onclick=()=>{if(!running&&forced!=null&&v.readyState>=1)v.currentTime=stop[forced];forced=null;running=!running;run()}
new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(art)
document.addEventListener('visibilitychange',run)
motion.onchange=()=>{if(motion.matches){running=false;run()}}
show(0);if(!running)still(0);run()
})()
