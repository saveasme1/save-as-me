(()=>{
const $=s=>document.querySelector(s)
const go=$('#go'),out=document.createElement('button')
out.id='outside13';out.textContent='창밖 풍경만 보기'
go.after(out);go.disabled=false;go.textContent='조종석에서 시작 · 22MB'
$('#credit').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
function script(file){
 return new Promise((ok,bad)=>{const s=document.createElement('script');s.src='lab/'+file+'.js';s.onload=ok;s.onerror=bad;document.body.append(s)})
}
async function begin(deck){
 go.disabled=out.disabled=true
 const button=deck?go:out
 button.textContent=deck?'조종석 준비 중…':'비행 준비 중…'
 try{
  if(deck)await script('cockpit')
  const ready=new MutationObserver(()=>{
   if(!go.disabled){ready.disconnect();out.hidden=true;go.click()}
  })
  ready.observe(go,{attributes:true,attributeFilter:['disabled']})
  await script('fly')
 }catch{go.disabled=out.disabled=false;go.textContent='조종석 다시 불러오기';out.textContent='창밖 풍경만 보기'}
}
go.onclick=()=>begin(true);out.onclick=()=>begin(false)
})()
