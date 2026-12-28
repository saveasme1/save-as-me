(()=>{
const one=(s,p=document)=>p.querySelector(s),many=(s,p=document)=>Array.from(p.querySelectorAll(s))
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('as23.'+k))??d}catch{return d}}
const put=(k,v)=>{try{localStorage.setItem('as23.'+k,JSON.stringify(v));return true}catch{return false}}
const download=(name,body,type='text/plain')=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([type==='text/plain'?'\ufeff':'',body],{type:type+';charset=utf-8'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function copy(btn,value){
 const label=btn.textContent
 try{await navigator.clipboard.writeText(value);btn.textContent='복사 완료';setTimeout(()=>btn.textContent=label,1600)}
 catch{window.prompt('아래 내용을 선택해 복사하세요.',value)}
}
const entries=[
['kkachi','까치산 냉면·김치찌개','식당 · 택배 판매','식당을 찾았던 손님이 집에서도 같은 메뉴를 주문할 수 있게 하려면?','돼지고기 김치찌개와 참치 김치찌개를 택배 상품으로 만들고, 매장에서 주문 페이지로 바로 연결되는 QR 안내물을 제작했습니다.','상품 구성 · 포장 디자인 · 조리 영상 · 판매 페이지','photos26/store','a'],
['maker','메이커브릿지','카페24 앱스토어 · 주문 제작','주문은 쇼핑몰로, 사진은 메신저로 따로 받을 때','고객이 사진과 글을 넣고 주문하면 판매자가 주문 내역에서 해당 시안과 파일을 확인합니다.','사진·문구 편집 · 인쇄 미리보기 · 제작 파일','portfolio/charm','c'],
['asflower','애즈플라워','꽃집 · 쇼핑몰 제작','꽃을 직접 고르는 손님도, 추천받고 싶은 손님도 있을 때','꽃을 한 송이씩 조합하거나 선물할 사람에 맞춰 추천받고, 완성된 꽃다발을 바로 살 수도 있게 만들었습니다.','꽃 고르기 · 선물 추천 · 꽃다발 주문','portfolio/bloom','c'],
['desk','Desk & Day','문구 · 생활용품','종류가 많은 상품을 찾기 쉽게 보여 주고 싶은 브랜드','용도와 가격으로 고르고 상품 조합을 비교해 장바구니에 담습니다.','상품 검색 · 정렬 · 장바구니','day/day','c'],
['fold','FOLD / 03','패키징 · 기업 홈페이지','견적 요청마다 규격과 사양을 다시 확인하는 제조사','규격과 수량에 맞춰 예상 제작비를 보고 사양서를 저장할 수 있습니다.','제작 공정 · 견적 계산 · 사양서','day/works','b'],
['soda','PLOP','음료 · 3D 쇼핑몰','제품을 체험하는 방식으로 소개하고 싶은 브랜드','캔을 돌려 보고 맛의 차이를 비교한 뒤 묶음 수량을 고릅니다.','3D 제품 · 게임 · 맛 비교','lite/soda','c'],
['pearl','ORELLE','주얼리 · 쇼핑몰','크기와 착용감이 중요한 액세서리 브랜드','제품 영상과 착용 사진을 오가며 크기와 실루엣을 확인합니다.','착용 사진 · 영상 · 선물 포장','lite/pearl','c'],
['press','FORM / 03','명함 · 인쇄 주문','시안 확인과 수정에 시간이 걸리는 인쇄소','문구와 색을 정하고 로고를 배치한 시안을 장바구니에 담습니다.','실시간 미리보기 · 규격별 가격','lite/press','c'],
['forno','FORNO SERA','화덕피자 · 냉동 배송','배달 지역 밖에서도 메뉴를 판매하고 싶은 음식점','장바구니에 넣은 메뉴에 따라 냉동 배송과 매장 수령을 구분합니다.','브랜드 스토리 · 냉동 배송 · 포장','lite/forno','a'],
['dam','담소바','외식 · 메뉴판','메뉴 조합을 쉽게 제안하고 싶은 매장','메밀면과 곁들임을 함께 고르고 인원별 금액을 확인합니다.','메뉴 추천 · 인원별 금액','lite/dam','a'],
['miel','Miel Matin','베이커리 · 카페','여러 빵과 음료를 한 번에 주문받는 카페','접시에 메뉴를 담아 아침 식사 구성을 직접 만들어 봅니다.','메뉴 조합 · 포장 주문','lite/miel','a'],
['orbit','Orbit','오디오 · 3D 쇼핑몰','제품의 구조와 소재를 입체적으로 보여 주려는 브랜드','턴테이블을 회전하고 색상과 구성을 바꿔 봅니다.','3D 회전 · 확대 · 색상 변경','lite/orbit72','c'],
['flight','집으로 가는 하늘길','3D 비행 체험','몰입감 있는 브랜드 경험이 필요한 팀','김포에서 울산으로 가는 조종석에서 창밖을 둘러봅니다.','3D 조종석 · 항로 연출','lite/flight','c'],
['film','In Rotation','제품 영상','제품이 움직이는 모습을 보여 주고 싶은 브랜드','턴테이블의 움직임을 짧은 영상에 담았습니다.','촬영 구성 · 제품 연출','lite/orbit72','b']]
const catalog=new Map(entries.map(([id,name,tag,who,how,scope,img,path])=>[id,{id,name,tag,who,how,scope,img:'assets/'+img+(img==='share16'?'.jpg':'.webp'),path,url:id+'.html'}]))
for(const id of ['desk','dam','soda'])catalog.get(id).img='assets/show28/'+id+'.jpg'
const details={'kkachi.html#detail':'까치산 김치찌개 상세페이지'}
for(const [n,labels] of Object.entries({desk:['데일리 노트','트리오 펜 세트','포켓 트레이'],soda:['유자 스파클링','라임 스파클링','포도 스파클링'],pearl:['스터드 귀걸이','진주 펜던트','오픈 링'],press:['활판 엽서','스튜디오 명함','그래픽 포스터']})){
 labels.forEach((label,i)=>details[n+'.html#p'+i]=label)
}
for(const [url,name] of Object.entries(details)){
 const v=catalog.get(url.split('.')[0])
 catalog.set(url,{...v,name,url,id:url,img:url.startsWith('desk.html')?'assets/day/d'+url.slice(-1)+'.webp':v.img,tag:v.name+' · 상세페이지',scope:'상세페이지 · '+v.scope})
}
const page=location.pathname.split('/').pop().split('.')[0]||'index',params=new URLSearchParams(location.search)
const clean=ids=>[...new Set(Array.isArray(ids)?ids:[])].filter(id=>catalog.has(id)).slice(0,6)
let saved=clean(get('saved',[]))
const chosen=()=>saved.map(k=>catalog.get(k))
const projectLink=v=>'https://save-as.me/'+v.url
const topicNames=['온라인 판매 준비','판매가·비용 점검','자사몰 제작','주문·배송 자동화']
const consultLink=v=>'index.html?case='+encodeURIComponent(v.id)+'#contact'
const icon='<svg width="18" height="20" viewBox="0 0 20 22" aria-hidden="true"><path d="M4 2h12v17l-6-4-6 4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>'
const dialogs=document.createElement('dialog')
dialogs.className='asDialog23';dialogs.setAttribute('aria-label','관심 사례 비교');document.body.append(dialogs)
dialogs.addEventListener('click',e=>{if(e.target===dialogs&&Math.abs(e.clientX-innerWidth/2)>dialogs.offsetWidth/2)dialogs.close()})
const note=document.createElement('div');note.className='asToast23';note.setAttribute('role','status');document.body.append(note)
let timer
const toast=msg=>{clearTimeout(timer);note.textContent=msg;note.hidden=false;timer=setTimeout(()=>note.hidden=true,2300)}
function update(){
 many('[data-save23]').forEach(b=>{const on=saved.includes(b.dataset.save23);b.setAttribute('aria-pressed',on);b.title=catalog.get(b.dataset.save23).name+(on?' 관심 사례에서 빼기':' 관심 사례에 담기');b.setAttribute('aria-label',b.title)})
 many('[data-count23]').forEach(s=>s.textContent=saved.length)
 document.dispatchEvent(new Event('selection23'))
}
function toggle(id){
 if(!catalog.has(id))return
 const remove=saved.includes(id)
 if(!remove&&saved.length>=6){toast('최대 6개까지 비교할 수 있습니다.');return}
 saved=remove?saved.filter(x=>x!==id):[...saved,id]
 const kept=put('saved',saved)
 update()
 if(dialogs.open)compare()
 else toast(!kept?'이 화면에서만 선택됩니다.':remove?'관심 사례에서 뺐습니다.':'관심 사례에 담았습니다.  '+saved.length+' / 6')
}
const caseCard=v=>`<article><div><img src="${v.img}" alt=""><div><small>${v.tag}</small><b>${v.name}</b></div><button data-save23="${v.id}">×</button></div><p>${v.who}</p><p>${v.how}</p><strong>${v.scope}</strong><a href="${v.url}">사례 열기 ↗</a></article>`
function compare(){
 note.hidden=true;clearTimeout(timer)
 dialogs.innerHTML=`<div class="asInner23"><div class="asLine23"><h2>관심 사례 <em>${saved.length}</em></h2><button data-close23>닫기 ×</button></div>${saved.length?`<div class="compare23">${chosen().map(caseCard).join('')}</div><div class="asLine23"><button id="share23">목록 링크 복사</button><a href="${one('#contact')?'#contact':'index.html#contact'}" id="planInquiry23">선택한 사례로 문의하기 ↗</a></div>`:'<p>마음에 드는 사진의 책갈피를 누르세요. 최대 6개까지 모아서 어떤 작업을 했는지 비교할 수 있습니다.</p><a href="work.html#work" data-close23>작업 사례 보기 →</a>'}</div>`
 if(!dialogs.open)dialogs.showModal()
 many('[data-close23]',dialogs).forEach(b=>b.onclick=()=>dialogs.close())
 if(saved.length){
 one('#share23').onclick=e=>copy(e.currentTarget,'https://save-as.me/work.html?list='+encodeURIComponent(saved.join(','))+'#work')
 one('#planInquiry23').onclick=()=>{dialogs.close();document.dispatchEvent(new Event('useSelection23'))}
 }
 update()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-save23],[data-compare23]')
 if(!b)return
 e.preventDefault()
 if(b.hasAttribute('data-compare23'))compare()
 else toggle(b.dataset.save23)
})
window.addEventListener('pageshow',e=>{if(e.persisted){saved=clean(get('saved',saved));update()}})
window.addEventListener('storage',e=>{if(e.key==='as23.saved'){saved=clean(get('saved',[]));if(dialogs.open)compare();else update()}})
const work=one('#work')
if(work){
 const cards=[]
 for(const a of many('.scGrid14 a:not(.free16),a.fullLink15',work)){
  const href=a.getAttribute('href'),id=details[href]?href:href.split('.')[0],v=catalog.get(id)
  if(!v)continue
  const holder=a.closest('.mb16')||a
  let frame=holder
  if(frame===a){
   frame=document.createElement('div');frame.className='caseWrap23';a.before(frame);frame.append(a)
  }
  frame.insertAdjacentHTML('beforeend',`<button type="button" class="pin23" data-save23="${id}">${icon}</button>`)
  cards.push({frame,v,group:a.closest('[data-collection]'),text:[v.name,v.tag,v.scope,v.how,v.who,a.textContent,id].join(' ').toLowerCase().replace(/\s/g,'')})
 }
 const head=one('.scHead14')
 head.insertAdjacentHTML('afterend',`<div class="finder23"><label><svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/></svg><input type="search" aria-label="작업 사례 검색" placeholder="예) 식당, 인쇄, 꽃집" maxlength="42"></label><button data-compare23>${icon} 관심 사례 <b data-count23></b></button><button id="filterLink23" aria-label="검색 결과 링크 복사" title="검색 결과 링크 복사"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 7l3-3a5 5 0 1 1 7 7l-4 4a5 5 0 0 1-7-1M14 17l-3 3a5 5 0 1 1-7-7l4-4a5 5 0 0 1 7 1"/></svg></button></div><div class="hits23" hidden><span aria-live="polite"></span><button>전체 보기 ↺</button></div>`)
 const input=one('.finder23 input'),choices=many('[data-choose]'),hits=one('.hits23')
 const allowed=x=>choices.some(b=>b.dataset.choose===x)?x:'all'
 let key=allowed(params.get('view'))
 input.value=(params.get('find')||'').slice(0,42)
 function url(){
  const u=new URL('work.html',location.href);u.hash='work'
  if(key!=='all')u.searchParams.set('view',key)
  if(input.value.trim())u.searchParams.set('find',input.value.trim())
  return u
 }
 function filter(persist=true){
  const words=input.value.toLowerCase().trim().split(/\s+/)
  choices.forEach(b=>b.setAttribute('aria-pressed',b.dataset.choose===key))
  for(const c of cards)c.frame.hidden=!words.every(w=>c.text.includes(w))
  many('[data-collection]',work).forEach(g=>g.hidden=key!=='all'&&key!==g.dataset.collection||!cards.some(c=>c.group===g&&!c.frame.hidden))
  const count=cards.filter(c=>!c.frame.hidden&&!c.group.hidden).length
  hits.hidden=!input.value&&key==='all'
  one('span',hits).textContent=count?count+'개 사례':'일치하는 사례가 없습니다.'
  if(persist){const u=new URL(location.href);for(const k of ['find','view','list'])u.searchParams.delete(k);for(const [k,v] of url().searchParams)u.searchParams.set(k,v);history.replaceState(history.state,'',u)}
 }
 choices.forEach(b=>b.onclick=()=>{key=b.dataset.choose;filter()})
 input.oninput=()=>filter()
 one('button',hits).onclick=()=>{input.value='';key='all';filter();input.focus({preventScroll:true})}
 one('#filterLink23').onclick=async()=>{try{await navigator.clipboard.writeText(url().href);toast('검색 결과 링크를 복사했습니다.')}catch{prompt('주소를 복사하세요.',url().href)}}
 const reset=()=>{if(['#work','#stores','#deep','#restaurants','#experiments'].includes(location.hash)){input.value='';key='all';filter();one(location.hash)?.scrollIntoView()}}
 window.addEventListener('hashchange',reset)
 document.addEventListener('click',e=>{if(e.target.closest('a[href="#work"]')){input.value='';key='all';filter()}})
 filter(false)
 const list=clean((params.get('list')||'').split(','))
 if(list.length){
  dialogs.innerHTML=`<div class="asInner23"><h2>공유받은 사례</h2><p></p><div class="asLine23"><button>닫기</button><button>관심 사례에 추가</button></div></div>`
  one('p',dialogs).textContent=list.map(k=>catalog.get(k).name).join(' · ')
  const [close,add]=many('button',dialogs)
  close.onclick=()=>dialogs.close()
  add.onclick=()=>{if(new Set([...saved,...list]).size>6){one('p',dialogs).textContent='최대 6개까지 담을 수 있습니다. 기존 목록에서 먼저 비워 주세요.';return}saved=clean([...saved,...list]);put('saved',saved);compare()}
  dialogs.showModal()
 }
}
if(['maker','asflower','kkachi'].includes(page)){
 const v=catalog.get(page),next=entries.slice(0,3).map(t=>catalog.get(t[0])).filter(t=>t.id!==page)
 one('footer').insertAdjacentHTML('beforebegin',`<section class="caseEnd23"><small>세이브애즈가 맡은 일</small><h2>${v.scope}</h2><p>${v.how}</p><div class="asLine23"><button data-save23="${v.id}">${icon} 관심 사례</button><a href="${consultLink(v)}">우리 가게도 상담하기 ↗</a></div><div class="pairLinks23">${next.map(t=>`<a href="${t.url}"><img src="${t.img}" loading="lazy" alt=""><span>${t.name}<small>${t.tag} ↗</small></span></a>`).join('')}</div></section>`)
 many('a[href="index.html#contact"]').forEach(a=>a.href=consultLink(v))
}
window.AS23={get,put,download,copy,one,many,catalog,chosen,projectLink,params,topicNames,toast,page,compare}
update()
})()
