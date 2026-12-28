(()=>{
const {one,many,params,chosen,copy,download,topicNames,catalog,projectLink,page,toast}=AS23
const stage='abcd'.indexOf(page.split('-')[1]||'?')
const contact=one('#contact'),ref=catalog.get(params.get('case'))
const shortcuts=[
 ['첫 상품의 구성과 가격','stage-a.html','하나씩 살 때와 여러 개를 살 때 배송비가 얼마나 달라지는지 따져 보고, 처음 팔 구성과 가격을 제안합니다.','상품 구성안 · 가격표'],
 ['택배용 포장 디자인','kkachi.html','깨지기 쉬운 부분을 고정하고 상자 크기와 재질을 고릅니다. 포장에는 브랜드 색상과 제품의 특징을 보여 주는 사진이나 그림을 넣습니다.','포장 시안 · 재질과 규격'],
 ['상품 사진과 상세페이지','work.html#deep','크기가 궁금한 물건은 손에 쥔 모습을, 음식은 한 팩을 그릇에 담은 모습을 찍습니다. 제품명과 규격은 검색엔진도 읽을 수 있도록 글자로 넣습니다.','사진 · 상세페이지 코드'],
 ['우리 브랜드의 쇼핑몰','stage-c.html','손님이 크기와 수량을 고르고 결제하는 화면을 만듭니다. 자주 사는 상품은 지난 주문에서 바로 찾을 수 있게 합니다.','자사몰 · 옵션 설정표'],
 ['배송을 맡기면 얼마가 들까요?','system.html#supply','자사몰에서 절약할 수 있는 수수료에서 결제비와 추가 광고비를 뺍니다. 그 돈으로 물류센터 보관료와 포장비를 얼마나 충당할 수 있는지 계산합니다.','비용 비교 · 물류 연동 설계'],
 ['숏폼 자동 제작과 일괄 배포','system.html#publish','상품 사진과 문구로 영상을 만들고 여러 채널에 한 번에 게시합니다. 주기적인 자동 게시는 다음 개발 목표입니다.','영상 시안 · 채널별 게시 설정'],
 ['물류센터에서 고객 문 앞까지','system.html#system','주문을 받아 출고할 수량을 계산하고 취소나 품절은 따로 분류합니다. 발송 후에는 송장번호를 쇼핑몰에 반영합니다.','오늘 보낼 주문과 보류할 주문'],
 ['재고가 떨어지기 전 발주 준비','system.html#predict20','하루에 몇 개가 팔리고 입고까지 며칠이 걸리는지 보고 다음 주문일을 계산합니다. 거래처별 메시지와 발주서의 자동 전송은 개발 목표입니다.','발주 날짜 · 거래처에 보낼 문안']]
if(one('.cycle20')){
 const cycle=one('.cycle20')
 cycle.innerHTML=`<summary>단계별 작업과 결과물 보기</summary><div class="as23 cycleBody23" id="cycleBody23"></div>`
 const buttons=many('#chain10 button')
 function explain(i){
  const [name,url,desc,scope]=shortcuts[i]
  one('#cycleBody23').innerHTML=`<div><small>0${i+1} / 08</small><h3>${name}</h3><p>${desc}</p><b>${scope}</b></div><div><a class="cta23" href="${url}">자세히 보기 ↗</a><button id="cycleNext23">다음 단계 →</button></div>`
  one('#cycleNext23').onclick=()=>buttons[(i+1)%8].click()
 }
 function select(){const i=Math.max(0,buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true'));explain(i)}
 cycle.ontoggle=()=>{if(cycle.open){if(one('#play10').getAttribute('aria-label')==='영상 일시 정지')one('#play10').click();select()}}
 buttons.forEach((b,i)=>b.addEventListener('click',()=>{if(cycle.open)explain(i)}))
 one('#step10').setAttribute('aria-live','off')
 const observer=new MutationObserver(()=>{if(cycle.open)select()});observer.observe(one('#step10'),{childList:true})
}
if(!contact)return
const mail=one('#mail')
const additional=['패키징 디자인','숏폼 제작·배포','맞춤형 프로그램 개발']
additional.forEach(label=>{one('#topics').insertAdjacentHTML('beforeend',`<button data-pick="${label}" aria-pressed="false">${label}</button>`)})
one('#contact p').textContent='처음이라면 팔고 싶은 상품을, 이미 판매 중이라면 요즘 가장 손이 많이 가는 일을 알려 주세요. 필요한 부분만 맡기셔도 됩니다.'
one('#topics').insertAdjacentHTML('afterend',`<div class="as23 brief23"><div class="ref23"><label><input type="checkbox" id="attach23"> 참고할 작업 사례</label><button data-compare23>목록 보기 <span data-count23></span> ↗</button></div><div id="source23" hidden></div><div id="scope23" hidden></div><div class="briefFields23"><label>판매할 상품이나 쇼핑몰 주소<input maxlength="100" id="company23" placeholder="예) 식당에서 파는 김치찌개"></label><label>희망 일정<input id="target23" maxlength="40" placeholder="예) 5월 중순, 협의 가능"></label></div><label>어떤 도움이 필요하세요?<textarea id="request23" maxlength="400" rows="3" placeholder="예) 찌개를 택배로 팔고 싶어요. 사진 촬영과 주문 페이지 제작을 같이 맡길 수 있을까요?"></textarea></label></div>`)
one('.contacts').insertAdjacentHTML('beforebegin',`<div class="as23 briefSide23"><div class="sheet23"><div class="asLine23"><b>문의서 미리보기</b><button id="clear23">초기화 ↺</button></div><pre id="letter23"></pre><div class="asLine23"><button id="copy23">내용 복사</button><button id="download23">문의서 저장 ↓</button></div></div><small id="mailHint23">메일 앱이 열리지 않으면 문의 내용을 복사해 아래 주소로 보내세요.</small></div>`)
one('.briefSide23').append(one('.contacts'))
const field=id=>one('#'+id+'23')
let context='',reference=ref
function setScope(s){
 context=s||'';field('scope').hidden=!context
 field('scope').textContent=context
 if(context){const b=document.createElement('button');b.textContent='제외 ×';b.onclick=()=>{setScope('');fill()};field('scope').append(b)}
}
function showRef(){
 field('source').hidden=!reference
 if(reference){
  field('source').textContent='참고 사례　'+reference.name
  const b=document.createElement('button');b.textContent='제외 ×';b.onclick=()=>{reference=null;showRef();fill()};field('source').append(b)
 }
}
function pick(n){
 if(n<0||n>3){many('[data-pick]').forEach(b=>b.setAttribute('aria-pressed','false'));return}
 const title=topicNames[n]
 if(title)many('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick===title))
}
function fill(){
 const cases=chosen(),attach=field('attach')
 attach.disabled=!cases.length
 if(!cases.length)attach.checked=false
 const items=[...new Set([reference,...(attach.checked?cases:[])].filter(Boolean))]
 const topics=many('[data-pick][aria-pressed="true"]').map(b=>b.dataset.pick)
 const subject=topics.slice(0,2).join(' · ')||reference?.name||'프로젝트'
 const body=['안녕하세요. 아래 내용으로 상담하고 싶습니다.',topics.length?'상담 분야　'+topics.join(', '):'',field('company').value.trim()?'상품·업종　'+field('company').value.trim():'',field('target').value.trim()?'희망 일정　'+field('target').value.trim():'',field('request').value.trim(),context,items.length?'참고할 작업 사례\n'+items.map(v=>v.name+'　'+projectLink(v)).join('\n'):''].filter(Boolean).join('\n\n')
 field('letter').textContent=body
 const href='mailto:saveasme1@gmail.com?subject='+encodeURIComponent('[상담 문의] '+subject)+'&body='+encodeURIComponent(body)
 mail.href=href.length>1850?'mailto:saveasme1@gmail.com?subject='+encodeURIComponent('[상담 문의] '+subject):href
 field('mailHint').textContent=href.length>1850?'문의서가 길어 메일 제목만 열립니다. 내용을 복사한 뒤 메일 본문에 붙여 넣으세요.':'메일 앱이 열리지 않으면 문의 내용을 복사해 아래 주소로 보내세요.'
}
showRef()
if(reference)pick('abcd'.indexOf(reference.path));else if(stage>=0)pick(stage)
if(params.get('case')&&reference)field('request').placeholder=reference.name+' 사례에서 마음에 든 부분을 알려 주세요.'
field('clear').onclick=()=>{
 one('#selectedPath')?.click()
 many('[data-pick]').forEach(b=>b.setAttribute('aria-pressed','false'));for(let id of ['company','target','request'])field(id).value=''
 field('attach').checked=false;setScope('');reference=null;showRef();fill()
}
field('copy').onclick=e=>copy(e.currentTarget,field('letter').textContent)
field('download').onclick=()=>download('세이브애즈-상담문의.txt',field('letter').textContent)
contact.addEventListener('input',fill)
document.addEventListener('selection23',fill)
document.addEventListener('useSelection23',()=>{field('attach').checked=true;fill()})
document.addEventListener('click',e=>{
 if(e.target.closest('[data-pick],[data-topic],#consult,#selectedPath'))fill()
 if(e.target.closest('[data-compare23]'))many('[data-count23]').forEach(s=>s.textContent=chosen().length)
})
AS23.refreshBrief=fill
AS23.inquire=(text,idx,when='')=>{setScope(text);if(when)field('target').value=when;pick(idx);fill();location.hash='contact';contact.scrollIntoView()}
many('[data-count23]').forEach(s=>s.textContent=chosen().length)
fill()
const menu=one('#menu'),nav=one('#nav')
if(menu){
 menu.addEventListener('click',()=>{if(menu.getAttribute('aria-expanded')==='true')one('a',nav)?.focus({preventScroll:true})})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.contains(document.activeElement))menu.focus()})
 document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&e.target!==menu&&nav.classList.contains('open'))menu.click()})
}
})()
