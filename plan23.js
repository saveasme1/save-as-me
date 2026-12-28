(()=>{
const {one,many,download,copy,params,page,inquire,topicNames,get,put}=AS23
const stages=[
 ['기획','판매할 상품 정하기',3,'상품 구성안과 판매가','판매 단위와 예상 원가를 정하고 비슷한 상품의 가격을 비교합니다.',['상품 사진과 규격','원가와 판매가','기존 판매처와 고객층']],
 ['디자인','패키징과 촬영',8,'포장 시안과 제품 사진','제품을 보호할 완충 방식과 브랜드 색을 정하고, 포장을 열어 쓰는 과정까지 촬영합니다.',['기존 로고와 색상','포장 규격과 발주 단위','촬영용 샘플']],
 ['콘텐츠','상세페이지 제작',5,'휴대폰용 상세페이지와 등록용 HTML 파일','손님이 자주 묻는 내용을 사진과 글로 설명합니다. 상품명과 규격은 검색엔진도 읽을 수 있게 HTML로 작성합니다.',['주요 장점과 사용법','규격과 주의사항','교환 및 배송 기준']],
 ['개발','자사몰 구축',10,'상품 목록부터 결제까지 이어지는 자사몰','상품을 찾고 옵션을 고르고 주문하는 과정을 모바일과 PC에서 검수합니다.',['상품과 옵션 목록','도메인과 판매 채널','배송비와 결제 방식']],
 ['운영','물류 연동과 시험 주문',5,'판매처별 품목 대조표와 시험 주문 결과','취소와 품절, 묶음 상품까지 확인하고 송장번호가 쇼핑몰에 맞게 표시되는지 점검합니다.',['물류사 양식과 계약 조건','개인정보를 지운 주문서','품목별 재고와 입고 기간']],
 ['홍보','숏폼 제작과 게시',3,'채널별 세로 영상과 게시 계획','영상 분위기와 첫 장면을 정한 뒤 채널별 문구와 공개 설정을 확인합니다.',['기존 사진과 영상','희망 채널과 게시 주기','사용 가능한 홍보 문구']]]
const presets=[[0,1,2],[0,2],[2,3],[4,5],[0,1,2,3,4,5]]
const index='abcd'.indexOf(page.split('-')[1]||'?')
if(index>=0){
 const list=presets[index].flatMap(i=>stages[i][5]).slice(0,6),host=one('.facts')
 host.insertAdjacentHTML('afterend',`<section class="as23 ready23"><div><small>상담 전 준비</small><h3>준비 자료 <span id="readyCount23"></span></h3><p>이미 갖고 계신 자료에 표시하세요. 빠진 자료는 상담할 때 함께 정리할 수 있습니다.</p><a href="plan.html?track=${'abcd'[index]}">작업 일정 짜기 →</a></div><div>${list.map((x,i)=>`<label><input type="checkbox" value="${i}">${x}</label>`).join('')}<button id="take23">준비 목록 저장 ↓</button></div></section>`)
 const checks=many('.ready23 input'),key='ready'+index,completed=get(key,[])
 checks.forEach((b,i)=>b.checked=Array.isArray(completed)&&completed.includes(i))
 const count=()=>{const ids=checks.filter(c=>c.checked).map(c=>+c.value);one('#readyCount23').textContent=ids.length+' / '+checks.length;put(key,ids)}
 one('.ready23').oninput=count;count()
 one('#take23').onclick=()=>download('상담-준비자료.txt',topicNames[index]+'\n\n'+list.map((x,i)=>(checks[i].checked?'[준비] ':'[확인] ')+x).join('\n'))
}
if(page!=='plan')return
const day=86400000,fmt=t=>new Date(t).toISOString().slice(0,10),today=Date.parse(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Seoul'}).format(new Date()))
const track=String(params.get('track')||'all'),pre=['a','b','c','d','all'].indexOf(track)
let selected=pre>=0?pre:4
const week=t=>{let w=new Date(t).getUTCDay();return w>0&&w<6}
function move(t,n){while(n){t+=Math.sign(n)*day;if(week(t))n-=Math.sign(n)}return t}
const short=t=>fmt(t).slice(5).replace('-','.')+' ('+'일월화수목금토'[new Date(t).getUTCDay()]+')'
const date=one('#date23'),mode=one('#mode23'),chart=one('#chart23')
date.value=fmt(today+56*day);date.min=fmt(today);date.max=fmt(today+730*day)
one('#sets23').innerHTML=[...topicNames,'전체 과정'].map((x,i)=>`<button data-set23="${i}">${x}</button>`).join('')
one('#task23').innerHTML=stages.map(([tag,title,n,scope,desc],i)=>`<div class="row23"><label><input type="checkbox" data-task23="${i}"><span>${title}</span></label><div><input type="number" inputmode="numeric" aria-label="${title} 작업일 수" min="1" max="90" required value="${n}"> 일</div></div>`).join('')
const inputs=many('[data-task23]'),days=many('#task23 [type=number]')
let summary='',events=[],target=''
function refresh(){
 many('[data-set23]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.set23===selected))
 const tasks=[]
 for(let [i,input] of inputs.entries()){
  days[i].disabled=!input.checked
  if(input.checked)tasks.push({i,d:days[i].valueAsNumber})
 }
 const reverse=mode.value==='end'
 let pivot=Date.parse(date.value)
 const err=!tasks.length?'작업을 하나 이상 선택해 주세요.':!date.validity.valid||!Number.isFinite(pivot)?'오늘부터 2년 이내의 날짜를 골라 주세요.':tasks.some(t=>!days[t.i].validity.valid)?'작업일은 1~90일 사이의 정수로 입력하세요.':''
 many('#outputs23 button').forEach(b=>b.disabled=!!err)
 if(err){chart.textContent=err;one('#span23').textContent='일정 확인';one('#range23').textContent='';return}
 while(!week(pivot))pivot+=(reverse?-1:1)*day
 for(let t of (reverse?[...tasks].reverse():tasks)){
  if(reverse){t.end=pivot;t.start=move(pivot,1-t.d);pivot=move(t.start,-1)}
  else{t.start=pivot;t.end=move(pivot,t.d-1);pivot=move(t.end,1)}
 }
 const start=tasks[0].start,end=tasks.at(-1).end,len=tasks.reduce((n,t)=>n+t.d,0)
 target=fmt(end)
 one('#span23').textContent=len+'일 작업 · 총 '+(1+(end-start)/day)+'일'
 one('#range23').textContent=fmt(start)+' → '+target
 const warning=start<today?'선택한 일정대로라면 이미 시작했어야 합니다. 마감일을 늦추거나 작업 범위를 줄여 보세요.':''
 let offset=0
 chart.innerHTML=(warning?`<p class="warn23">${warning}</p>`:'')+tasks.map(t=>{
   const [tag,title,,scope,desc]=stages[t.i],left=offset*100/len
   offset+=t.d
   return `<details><summary><span>${title}　${t.d}일</span><small>${short(t.start)} – ${short(t.end)}</small><i><u style="left:${left}%;width:${100*t.d/len}%"></u></i></summary><p>${desc}</p><b>결과물 · ${scope}</b></details>`
 }).join('')
 summary=['희망 작업 일정 (주말 제외, 공휴일·제작 대기 별도)',one('#range23').textContent,warning,...tasks.map(t=>stages[t.i][1]+'　'+fmt(t.start)+' ~ '+fmt(t.end)+' · '+t.d+'일')].filter(Boolean).join('\n')
 events=tasks
}
function preset(i){
 selected=i
 inputs.forEach((x,j)=>{x.checked=presets[i].includes(j);days[j].value=stages[j][2]})
 refresh()
}
many('[data-set23]').forEach((b,i)=>b.onclick=()=>preset(i))
one('#task23').oninput=()=>{selected=-1;refresh()};date.oninput=mode.onchange=refresh
preset(selected)
one('#txt23').onclick=()=>download('세이브애즈-작업계획.txt',summary+'\n\n'+events.map(t=>stages[t.i][1]+'\n결과물　'+stages[t.i][3]+'\n준비 자료　'+stages[t.i][5].join(', ')).join('\n\n'))
one('#cal23').onclick=()=>{
 const code=t=>fmt(t).replaceAll('-',''),stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//SAVE AS//Project Plan//KO','CALSCALE:GREGORIAN']
 for(const t of events){
  for(let a=t.start;a<=t.end;){
   let z=a
   while(z<t.end&&week(z+day))z+=day
   lines.push('BEGIN:VEVENT','UID:'+code(a)+'-task'+t.i+'-'+stamp+'@save-as.me','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+code(a),'DTEND;VALUE=DATE:'+code(z+day),'SUMMARY:세이브애즈 · '+stages[t.i][1],'TRANSP:TRANSPARENT','END:VEVENT')
   a=move(z,1)
  }
 }
 download('세이브애즈-작업일정.ics',lines.concat('END:VCALENDAR','').join('\r\n'),'text/calendar')
}
one('#ask23').onclick=()=>inquire(summary,selected<4?selected:-1,target)
})()
