// U²-Net small model. The photo and the mask stay in the current browser.
(()=>{
let model
function session(){
 if(!model)model=new Promise((ok,fail)=>{
   const tag=document.createElement('script')
   tag.src='card/ort.wasm.min.js'
   tag.onerror=()=>fail(new Error('runtime'))
   tag.onload=()=>{
    ort.env.wasm.numThreads=1
    ort.env.wasm.wasmPaths=new URL('card/',location.href).href
    ort.InferenceSession.create('card/u2netp.onnx',{executionProviders:['wasm']}).then(ok,fail)
   }
   document.head.append(tag)
 }).catch(e=>{model=null;throw e})
 return model
}
function ctx(w,h){
 const c=document.createElement('canvas')
 c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})
}
function flatMask(img,w,h){
 const p=img.data
 const corners=[0,w-1,w*(h-1),w*h-1].map(i=>p.slice(4*i,4*i+3))
 const base=corners.sort((a,b)=>corners.filter(v=>Math.hypot(...a.map((x,i)=>Math.abs(x-v[i])))>35).length-corners.filter(v=>Math.hypot(...b.map((x,i)=>Math.abs(x-v[i])))>35).length)[0]
 for(let i=0;i<p.length;i+=4){
  const d=(p[i]-base[0])**2+(p[i+1]-base[1])**2+(p[i+2]-base[2])**2
  if(d<5184)p[i+3]*=Math.max(0,(Math.sqrt(d)-28)/44)
 }
}
window.cardCut=async({mode,data_url},signal)=>{
 const im=new Image();im.src=data_url;await im.decode()
 const w=im.naturalWidth,h=im.naturalHeight,work=ctx(w,h)
 work.drawImage(im,0,0)
 if(mode==='solid'){
  const pixels=work.getImageData(0,0,w,h);flatMask(pixels,w,h);work.putImageData(pixels,0,0)
 }else{
  const net=await session(),s=320,n=s*s,temp=ctx(s,s)
  if(signal.aborted)throw Error('cancelled')
  temp.drawImage(im,0,0,s,s)
  const buf=temp.getImageData(0,0,s,s),px=buf.data,f=new Float32Array(3*n)
  for(let i=0;i<n;i++){
   f[i]=(px[i*4]/255-.485)/.229
   f[n+i]=(px[i*4+1]/255-.456)/.224
   f[n*2+i]=(px[i*4+2]/255-.406)/.225
  }
  const res=await net.run({[net.inputNames[0]]:new ort.Tensor('float32',f,[1,3,s,s])})
  const mask=res[net.outputNames[0]].data
  let lo=Infinity,hi=-Infinity
  for(const m of mask){lo=Math.min(lo,m);hi=Math.max(hi,m)}
  if(hi-lo<.00001)throw Error('empty')
  for(let i=0;i<n;i++)px[4*i+3]=(mask[i]-lo)*255/(hi-lo)
  temp.putImageData(buf,0,0)
  work.globalCompositeOperation='destination-in'
  work.drawImage(temp.canvas,0,0,w,h)
  Object.values(res).forEach(t=>t.dispose?.())
 }
 return work.canvas.toDataURL('image/png')
}
})()
