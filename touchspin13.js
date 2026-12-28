(()=>{
const canvas=document.querySelector('#can'),ctx=canvas.getContext('2d'),frames=[]
canvas.width=canvas.height=392
let active=-1,angle=0,down=null
function paint(){
 const img=frames[active]
 if(!img?.naturalWidth)return
 const i=(Math.round(angle)%30+30)%30
 ctx.clearRect(0,0,392,392)
 ctx.drawImage(img,i%6*392,Math.floor(i/6)*392,392,392,0,0,392,392)
 canvas.parentElement?.classList.add('ready')
}
window.flavor=i=>{
 active=i;angle=0
 if(!frames[i]){
  const image=frames[i]=new Image()
  image.onload=()=>{if(active===i)paint()}
  image.src='assets/lite/can'+i+'.webp'
 }
 paint()
}
canvas.onpointerdown=e=>{down=[e.clientX,angle];canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(down){angle=down[1]+(e.clientX-down[0])/9;paint()}}
canvas.onlostpointercapture=()=>down=null
canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();angle+=e.key==='ArrowLeft'?-1:1;paint()}}
})()
