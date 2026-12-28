(async()=>{
'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],status=$('#pcStatus')
const get=async key=>{const r=await fetch('card/'+key+'.json'+(key==='variants'?'?v=18':''));if(!r.ok)throw Error(key);return r.json()}
try{
 const [variants,conf,template,fonts,art]=await Promise.all(['variants','config','template','fonts','art'].map(get))
 const image=template.templates[0].print_location
 image.photo=new URL('card/blank.webp',location.href).href
 const db=await new Promise(resolve=>{
  try{
   const req=indexedDB.open('saveas-card-17',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('work')
   req.onerror=()=>resolve(null);req.onsuccess=()=>resolve(req.result)
  }catch(e){resolve(null)}
 })
 const store=(method,data)=>new Promise((resolve,reject)=>{
  if(!db)return resolve(null)
  const tx=db.transaction('work',method==='get'?'readonly':'readwrite'),table=tx.objectStore('work')
  const req=method==='put'?table.put(data,'current'):table[method]('current')
  tx.oncomplete=()=>resolve(req.result);tx.onabort=()=>reject(tx.error)
 })
 let saved=await store('get').catch(()=>null),selected=variants[0],amount=1,finish='유광',marks=[],show='front'
 const choose=(qty,coat,extra)=>variants.find(v=>v.qty===Number(qty)&&(v.qty!==500||(v.coat===coat&&v.extra===extra)))
 const labels=['금박','은박','홀로그램박','먹박','넘버링']
 const money=n=>Number(n).toLocaleString('ko-KR')+'원'
 for(const name of labels){const b=document.createElement('button');b.textContent=name;b.onclick=()=>{marks=labels.filter(s=>s===name?!marks.includes(s):marks.includes(s));render()};$('#extras').append(b)}
 function render(){
  const bulk=amount===500
  selected=choose(amount,finish,marks.join('+'))
  $('#unitBlock').hidden=bulk;$('#bulkBlock').hidden=!bulk
  if(!bulk)$('#qty').value=amount
  $('#minus').disabled=amount===1;$('#plus').disabled=amount===50
  for(const [selector,match] of [['[data-unit]',b=>Number(b.dataset.unit)===(bulk?500:1)],['[data-finish]',b=>b.dataset.finish===finish],['#extras button',b=>marks.includes(b.textContent)],['.pcQuick button',b=>Number(b.textContent)===amount]])
   all(selector).forEach(b=>b.setAttribute('aria-pressed',match(b)))
  if(!selected){$('#method').textContent='수량을 다시 확인해 주세요.';$('#price').textContent='';return}
  $('#method').textContent=selected.name
  $('#price').textContent=money(selected.price)
  $('#lead').textContent='제작 '+(bulk?14:amount<=20?3:5)+'영업일 · 양면 인쇄 및 부가세 포함 · 배송비 별도'
  status.textContent=saved&&selected.code!==saved.code?'옵션을 변경했습니다. 다시 편집한 뒤 저장하면 도안에 반영됩니다.':saved?'저장한 도안을 불러왔습니다.':'앞면과 뒷면을 따로 편집하고 3D로 확인해 보세요.'
 }
 function apply(v){if(!v)return;amount=v.qty;finish=v.coat||'유광';marks=v.extra?v.extra.split('+'):[];render()}
 function quantity(n){amount=Math.min(50,Math.max(1,Math.round(+n||1)));marks=[];render()}
 $('#qty').onchange=e=>quantity(e.target.value)
 $('#qty').oninput=e=>{let n=Number(e.target.value);if(Number.isInteger(n)&&n>0&&n<=50)quantity(n)}
 $('#minus').onclick=()=>quantity(amount-1);$('#plus').onclick=()=>quantity(amount+1)
 all('.pcQuick button').forEach(b=>b.onclick=()=>quantity(b.textContent))
 all('[data-unit]').forEach(b=>b.onclick=()=>{amount=b.dataset.unit==='500'?500:Number($('#qty').value)||1;render()})
 all('[data-finish]').forEach(b=>b.onclick=()=>{finish=b.dataset.finish;render()})
 function preview(){
  const img=$('#pcFront'),src=saved?.[show]
  img.hidden=!src
  if(src)img.src=src;else img.removeAttribute('src')
  img.alt=show==='front'?'포토카드 앞면':'포토카드 뒷면'
  $('#pcCaption').textContent=src?'이 브라우저에 저장한 도안입니다.':saved?'이 면을 비워 두었습니다.':'사진이 없는 흰색 카드에서 시작합니다.'
  all('[data-show]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.show===show))
  $('.pcLocal').hidden=!saved
 }
 all('[data-show]').forEach(b=>b.onclick=()=>{show=b.dataset.show;preview()})
 $('#keep').onclick=()=>{
  if(!saved)return
  const a=document.createElement('a')
  a.download='포토카드-양면도안.json'
  const design=JSON.parse(saved.design_data)
  const ordered=variants.find(v=>v.code===saved.code)
  if(ordered)design.card_order={...ordered}
  a.href=URL.createObjectURL(new Blob([JSON.stringify(design)],{type:'application/json'}))
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 $('#erase').onclick=async()=>{
  if(!confirm('이 브라우저에 저장한 포토카드 도안과 임시저장 기록을 모두 지울까요?'))return
  try{
   await store('delete')
   if(db)await new Promise((resolve,reject)=>{
    const draft=indexedDB.open('saveas-card-drafts-17',1)
    draft.onerror=()=>reject(draft.error)
    draft.onupgradeneeded=()=>draft.result.createObjectStore('drafts').createIndex('time','time')
    draft.onsuccess=()=>{
     const tx=draft.result.transaction('drafts','readwrite')
     tx.objectStore('drafts').clear()
     tx.oncomplete=()=>{draft.result.close();resolve()}
     tx.onabort=()=>reject(tx.error)
    }
   })
   saved=null;history.replaceState(null,'','photocard.html');location.reload()
  }catch(e){status.textContent='도안 삭제를 마치지 못했습니다. 이 사이트의 저장 공간을 확인해 주세요.'}
 }
 const files=$('#attachments')
 files.onchange=()=>{
  const list=Array.from(files.files),bad=list.length>5||list.some(f=>f.size>10*1024*1024)
  if(bad)files.value=''
  $('#files').textContent=bad?'파일당 10MB 이하로 최대 5개까지 선택해 주세요.':list.map(f=>f.name+'  '+(f.size/1024/1024).toFixed(2)+'MB').join('\n')
 }
 window.ZeronCardOrder=Object.freeze({product:225,template:113,read:()=>({...selected}),quote:(q,c,e)=>{const v=choose(q,c,e);return v&&{...v}},check:v=>{if(!v||v.code!==choose(v.qty,v.coat,v.extra)?.code)throw Error('옵션을 다시 확인해 주세요.')},commit:async v=>{apply(variants.find(x=>x.code===v.code));show='front';preview();status.textContent=db?'양면 도안을 이 브라우저에 저장했습니다.':'이 탭에서만 도안을 다시 열 수 있습니다.'}})
 const reply=(obj,code=200)=>new Response(JSON.stringify(obj),{status:code,headers:{'Content-Type':'application/json'}})
 const prefix=location.origin+'/card/offline'
 const script=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)})
 function ref(item){return 'MB:'+item.id+':local'}
 async function request(url,init={}){
  const u=new URL(url,location.href)
  if(!u.href.startsWith(prefix+'/')){
   if(!init.method||init.method==='GET')return fetch(url,init)
   throw Error('체험 편집기에서는 서버에 저장하지 않습니다.')
  }
  const path=u.pathname.slice('/card/offline/'.length)
  if(path==='templates')return reply(template)
  if(path==='storefront-config')return reply(conf)
  if(path==='fonts')return reply(fonts)
  if(path==='clipart'){
   const key=u.searchParams.get('category')
   return reply({...art.index,collections:art.index.collections.filter(c=>!key||key==='전체'||key===c.category)})
  }
  if(path.startsWith('clipart/'))return reply(art[path.split('/')[1]]||{ok:false})
  if(path==='images/remove-background'){
   try{if(!window.cardCut)await script('card/cut.js');return reply({ok:true,data_url:await window.cardCut(JSON.parse(init.body),init.signal)})}
   catch(err){return reply({ok:false,message:'사진 분리가 완료되지 않았습니다. 다시 시도하거나 직접 지우기를 이용하세요.'},422)}
  }
  if(path==='designs'&&init.method==='POST'){
   const payload=JSON.parse(init.body),work=JSON.parse(payload.design_data)
   const next={id:crypto.randomUUID(),design_data:payload.design_data,code:work.card_order.code,front:payload.front||payload.preview_data,back:payload.back||null}
   await store('put',next)
   saved=next
   return reply({ok:true,design_ref:ref(next)})
  }
  if(saved&&path==='designs/'+saved.id){
   const work=JSON.parse(saved.design_data)
   work.card_order={...selected}
   return reply({ok:true,design:{id:saved.id,design_data:JSON.stringify(work)}})
  }
  return reply({ok:false},404)
 }
 window.cardWorkshop={request}
 window.__MB_EDITOR_CONFIG__={mallId:'saveas-demo',productNo:'225',productCode:'ZPC101',apiBase:prefix,appBase:new URL('card',location.href).href,ui:conf.config.ui}
 if(saved){$('.input_addoption').value=ref(saved);apply(variants.find(x=>x.code===saved.code))}
 render();preview()
 const auto=location.hash==='#edit'
 let started=false
 function ready(){
  const b=$('.mb-editor-cta--main')||$('.mb-editor-cta')
  if(!b||started)return
  started=true;observer.disconnect()
  if(auto)requestAnimationFrame(()=>b.click())
 }
 const observer=new MutationObserver(ready)
 observer.observe($('.infoArea'),{subtree:true,childList:true})
 await script('card/editor.js?v=19');ready()
 setTimeout(()=>{if(!started)status.textContent='편집기 연결을 확인하지 못했습니다. 새로고침해 주세요.'},5000)
}catch(e){status.textContent='편집기 자료를 불러오지 못했습니다. 새로고침해 주세요.';console.error(e)}
})()
