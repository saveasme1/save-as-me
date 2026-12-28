(()=>{
const {one,many,inquire,download,copy,topicNames,toast}=AS23
const num=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:1}),won=n=>num(Math.round(n))+'원'
const val=node=>many('input',node).map(x=>x.valueAsNumber)
const ok=node=>many('input',node).every(x=>x.validity.valid&&Number.isFinite(x.valueAsNumber))
const add=(parent,str)=>parent.insertAdjacentHTML('beforeend',str)
const field=(id,title,value,min=0,max=100000000)=>`<label>${title}<input id="${id}" type="number" min="${min}" max="${max}" step="1" required value="${value}" inputmode="numeric"></label>`
const save=(name,rows)=>download(name+'.csv','\ufeff'+rows.map(row=>row.join(',')).join('\r\n'),'text/csv')
const survey=one('#survey')
if(survey){
 const result=one('#result'),letters='abcd'
 const guide=[
 ['상품 하나를 정해 포장부터 시험 주문까지 먼저 진행해 보세요.','온라인 판매에 맞는 수량과 가격 정하기','샘플 포장 후 배송해 보기','kkachi.html','까치산 사례'],
 ['매출이 늘어도 남는 돈이 적다면 상품 구성부터 살펴보세요.','정산서로 건당 수수료 확인하기','묶음 구성별로 포장비와 배송비 비교하기','#margin','주문당 비용 계산'],
 ['손님이 지난번에 산 상품을 다시 주문해 보세요. 같은 옵션을 쉽게 찾을 수 있나요?','자주 묻는 옵션과 요청 정리하기','모바일에서 첫 주문과 재주문 비교하기','asflower.html','애즈플라워 사례'],
 ['주문을 옮겨 적는 일부터 줄이고 취소·품절 건은 따로 확인하세요.','판매처별 상품 번호와 창고 코드 연결하기','출고 전 수량과 취소 내역 점검하기','system.html#system','출고 과정 살펴보기']]
 function advise(){
  const ans=many('input:checked',survey).map(x=>+x.value)
  result.innerHTML=`<div class="asLine23"><span>진단 진행　${ans.length} / 3</span><button id="again23">다시 선택 ↺</button></div>`
  one('#again23').onclick=()=>{many('input',survey).forEach(x=>x.checked=false);advise();one('input',survey).focus()}
  if(ans.length<3)return
  const [selling,costs,delay]=ans,i=!selling?0:!costs?1:delay?3:2
  const [line,a,b,url,label]=guide[i]
  const title=['온라인 판매 준비','판매가·비용 점검','자사몰 제작','주문·배송 자동화'][i]
  const extra=i===1&&delay?'주문 정리 시간도 길다고 하셨으니, 비용을 점검한 뒤 출고 자동화도 함께 살펴보세요.':''
  add(result,`<div class="as23 answer23"><div><h3>${title}</h3><p>${line} ${extra}</p><ol><li>${a}</li><li>${b}</li></ol></div><div><a href="stage-${letters[i]}.html">작업 범위 보기 ↗</a><a href="${url}">${label} ↗</a><a href="plan.html?track=${letters[i]}">일정 짜기 ↗</a><button class="cta23" id="diag23">이 결과로 문의하기 ↘</button></div></div>`)
  one('#diag23').onclick=()=>inquire('진단 결과　'+title+'\n'+['온라인 판매 중','상품별 비용 파악','주문 정리 지연'].map((x,k)=>x+' '+(ans[k]?'예':'아니요')).join(' · '),i)
 }
 survey.onchange=advise;advise()
 const margin=one('#margin'),hours=one('#hours')
 margin.insertAdjacentHTML('afterend',`<section class="as23 analysis23"><div class="asLine23"><h3>판매가를 바꾸면 얼마나 달라질까요?</h3><button id="base23">현재 조건 저장</button></div><div class="fields23">${field('goal23','한 건에 남기고 싶은 금액 (원)',8000)}${field('volume23','월 주문 수 (건)',300,1,100000)}</div><div id="price23" aria-live="polite"></div><p>입력한 비용과 수수료만 적용합니다. ‘현재 조건 저장’을 누른 뒤 판매가나 원가를 바꾸면 두 조건을 비교할 수 있습니다. 저장한 값은 이 페이지를 닫으면 사라집니다.</p><div class="asLine23"><button id="priceFile23">계산 내역 저장 ↓</button><button id="priceAsk23">판매가 상담 ↘</button></div></section>`)
 let base,current
 const figure=(title,amount,negative=false)=>`<div><small>${title}</small><b class="${negative?'down23':''}">${amount}</b></div>`
 function price(){
  const out=one('#price23'),valid=ok(margin)&&ok(one('.fields23'))
  for(const b of many('.analysis23 button'))b.disabled=!valid
  if(!valid){out.textContent='금액과 수량을 확인해 주세요.';return}
  const [a,b,c,d,e,r]=val(margin),[goal,count]=val(one('.fields23'))
  const fixed=b+c+d+e,rate=Math.round(r*100)
  const fee=x=>Math.floor((x*rate+5000)/10000)
  const net=x=>x-fixed-fee(x)
  let high=1e8,low=0
  while(low<high){const mid=Math.floor((high+low)/2);if(net(mid)>=goal)high=mid;else low=mid+1}
  const left=net(a),total=left*count,target=net(low)>=goal?low:null
  current=[a,b,c,d,e,r,fee(a),left,count,total,goal,target??'범위 초과']
  out.innerHTML=`<div class="stats23">${figure('목표 금액을 남기려면 최소',target===null?'1억 원 이내 불가':won(target))}${figure('한 달 동안 남는 금액',won(total),total<0)}${figure('목표 대비 한 건당 차이',won(left-goal),left<goal)}</div>`
  if(base){
   const diff=total-base[9]
   add(out,`<div class="change23"><b>저장한 조건과 비교</b><p>판매가 ${won(base[0])} → ${won(a)}　·　주문 수 ${num(base[8])} → ${num(count)}건</p><p>월간 합계 ${won(base[9])} → ${won(total)}　<strong>${diff===0?'변동 없음':won(Math.abs(diff))+(diff>0?' 증가':' 감소')}</strong></p><button id="forget23">비교 해제 ×</button></div>`)
   one('#forget23').onclick=()=>{base=null;price()}
  }
 }
 one('#base23').onclick=()=>{base=current.slice();price()}
 one('#priceFile23').onclick=()=>save('주문당비용비교',[['조건','판매가','원가','포장','배송','광고','수수료율(%)','수수료','한 건에 남는 금액','월 주문','월간 합계','건당 목표','최저 판매가'],...(base?[['저장',...base]]:[]),['현재',...current]])
 one('#priceAsk23').onclick=()=>inquire('월 주문 '+num(current[8])+'건을 기준으로 판매가와 비용 구조를 비교하고 싶습니다.',1)
 margin.addEventListener('input',price);margin.addEventListener('reset',()=>setTimeout(price));one('.fields23').oninput=price;price()
 hours.insertAdjacentHTML('afterend',`<section class="as23 analysis23"><h3>업무 시간을 비용으로 환산해 보세요.</h3><div class="fields23">${field('hourValue23','시간당 비용 (원)',15000,0,1000000)}${field('monthly23','월 이용료 (원)',50000)}${field('setup23','초기 구축비 (원)',1500000)}</div><div id="roi23" aria-live="polite"></div><p>시간 차이에 시간당 비용을 곱하고 월 이용료를 뺀 예상치입니다. 인건비가 그대로라면 현금 지출이 줄어드는 대신 다른 업무에 쓸 시간이 생깁니다.</p><div class="asLine23"><button id="timeFile23">계산 내역 저장 ↓</button><a href="system.html#system">주문 자동화 살펴보기 ↗</a></div></section>`)
 function estimate(){
  const area=one('#hourValue23').closest('section'),out=one('#roi23'),down=one('#timeFile23')
  down.disabled=!ok(hours)||!ok(area)
  if(down.disabled){out.textContent='계산할 값을 확인해 주세요.';return}
  const [a,b,c,d]=val(hours),[hour,sub,setup]=val(area),seconds=a*b*(c-d),monthly=Math.round(seconds*hour/3600)-sub
  const months=monthly>0?Math.ceil(setup/monthly):null
  out.innerHTML=`<div class="stats23">${figure('월 시간 차이',num(seconds/3600)+'시간',seconds<0)}${figure('월 이용료를 뺀 환산액',won(monthly),monthly<0)}${figure('초기 비용 회수 예상',!setup?'초기 비용 없음':months===null?'회수 어려움':num(months)+'개월')}</div>`
  down.onclick=()=>save('업무시간비교',[['하루 주문','월 작업일','기존 시간(초)','변경 시간(초)','시간당 비용','월 이용료','구축비','월 환산액','회수 개월'],[a,b,c,d,hour,sub,setup,monthly,!setup?0:months??'해당 없음']])
 }
 hours.addEventListener('input',estimate);hours.addEventListener('reset',()=>setTimeout(estimate));one('#hourValue23').closest('section').oninput=estimate;estimate()
}
const cost=one('#cost20'),forecast=one('#predict20')
if(cost){
 const baseInputs=box=>many('input',box).slice()
 const ci=baseInputs(cost),pi=baseInputs(forecast)
 add(cost,`<div class="as23 insight23"><h3>주문이 몇 건이면 충분할까요?</h3><p id="minimum23"></p><button id="costAsk23">이 조건으로 물류 상담 ↘</button></div>`)
 function threshold(){
  const valid=ci.every(n=>n.validity.valid&&Number.isFinite(n.valueAsNumber)&&n.valueAsNumber<=1e9)
  one('#costAsk23').disabled=!valid
  const out=one('#minimum23')
  if(!valid){out.textContent='위 금액을 확인해 주세요.';return}
  const [orders,unit,f1,f2,ad,storage,ship]=ci.map(x=>x.valueAsNumber)
  const per=unit*(f1-f2)/100-ship,over=ad+storage
  const needed=per>0?Math.max(1,Math.ceil(over/per-1e-9)):null
  out.textContent=per>0?'주문 한 건당 수수료 차액에서 출고비를 빼면 '+num(per)+'원입니다. 월 고정비 '+won(over)+'을 충당하려면 약 '+num(needed)+'건이 필요합니다.':!over&&per===0?'수수료 차액과 출고비가 같습니다.':'수수료 차액만으로는 비용을 충당하기 어렵습니다. 건당 출고비와 수수료율을 확인하세요.'
  one('#costAsk23').onclick=()=>inquire('월 주문 '+num(orders)+'건, 평균 주문액 '+won(unit)+' 기준으로 자사몰과 위탁 물류 전환을 검토하고 싶습니다.',3)
 }
 cost.addEventListener('input',threshold);threshold()
 add(forecast,`<details class="as23 insight23"><summary>발주 수량과 요청 문구 만들기</summary><label>상품명<input id="item23" type="text" maxlength="45" placeholder="예) A5 노트" value="A5 노트"></label>${field('term23','입고 후 판매 일수',14,1,365)}${field('bundle23','발주 단위 (개)',10,1,100000)}<p id="lot23"></p><pre id="draft23"></pre><button id="draftCopy23">요청 문구 복사</button><p>오늘 발주하며 입고 대기 물량이 없는 경우입니다. 자동 발송되지 않습니다.</p></details>`)
 const extra=one('.insight23',forecast)
 const initial=forecast.oninput
 forecast.oninput=null
 function draft(){
  const inputs=extra.querySelectorAll('input')
  const original=[...pi].map(n=>n.valueAsNumber),[stock,sales,lead,buffer]=original,method=one('select',forecast).value
  const btn=one('#draftCopy23'),out=one('#draft23'),lot=one('#lot23')
  const valid=pi.every(x=>x.validity.valid&&Number.isFinite(x.valueAsNumber)&&x.valueAsNumber<=1e9)
  btn.disabled=true;out.textContent=''
  if(!valid||![...inputs].every(x=>x.validity.valid&&x.value.trim())){lot.textContent='상품명과 수량을 확인해 주세요.';return}
  const range=+one('#term23').value,unit=+one('#bundle23').value
  const qty=Math.ceil(Math.max(0,Math.ceil(sales*(lead+range)-1e-8)+buffer-stock)/unit)*unit
  lot.textContent=qty?'추천 발주량 '+num(qty)+'개 · 입고까지 '+lead+'일과 이후 '+range+'일 판매량에 여유분을 더하고 재고를 뺀 뒤 '+unit+'개 단위로 올렸습니다.':'현재 재고로 충분합니다. 추가 발주가 필요하지 않습니다.'
  if(!qty)return
  const item=one('#item23').value.trim()
  out.textContent=method==='주문 플랫폼'?item+' / '+qty+'개 / 납기 확인 요청':(method==='이메일'?'[발주 요청] '+item+' '+num(qty)+'개\n\n':'')+'안녕하세요. '+item+' '+num(qty)+'개 발주를 요청드립니다. 출고 가능일과 금액을 알려 주세요. 감사합니다.'
  btn.disabled=false;btn.onclick=()=>copy(btn,out.textContent)
 }
 forecast.addEventListener('input',e=>{if(!extra.contains(e.target))initial();draft()})
 draft()
}
})()
