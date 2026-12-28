// Inquiry-only storefront. No delivery details or payments are collected here.
window.store27=(()=>{
 const address='경기도 의정부시 신흥로 234, 10층 S09호 (의정부동, CRC빌딩)'
 const email='saveasme1@gmail.com',tel='070-7954-9987'
 const won=n=>n.toLocaleString('ko-KR')+'원'
 const footer=()=>`<div class="business27"><div><strong>세이브애즈</strong><p>대표 김규동　 사업자등록번호 463-01-03729<br>통신판매업 신고번호 2025-의정부흥선-0381<br>사업장　${address}</p></div><div><strong>상품 문의</strong><p><a href="tel:${tel}">${tel}</a><br><a href="mailto:${email}">${email}</a></p><small>방문 수령과 반품은 먼저 문의해 주세요.</small></div></div>`
 function open(brand,rows,question=''){
  const sum=rows.reduce((s,x)=>s+x.price*x.n,0),delivery=sum>=50000?0:3200
  const dialog=document.createElement('dialog')
  dialog.id='pay20'
  dialog.className='contact27'
  dialog.setAttribute('aria-labelledby','contactTitle27')
  dialog.innerHTML=`<button data-close type="button" aria-label="닫기">×</button><small></small><h2 id="contactTitle27">구매 문의</h2><div class="lines27"></div><p>택배비 ${delivery?won(delivery):'무료'} 포함　<b>${won(sum+delivery)}</b></p><label>문의 내용<textarea rows="3" maxlength="450"></textarea></label><p class="help27">메일 앱에서 보내기를 누르면 세이브애즈에 전달됩니다. 재고와 출고일을 확인한 뒤 회신드립니다. 이 단계에서 주문이나 결제는 진행되지 않습니다.</p><a class="write27">메일 앱에서 보내기 ↗</a><div class="fallback27"><button type="button" data-copy>내용 복사</button><a href="tel:${tel}">전화 문의</a></div><p class="copy27" role="status">${email}</p>`
  const $=s=>dialog.querySelector(s)
  $('small').textContent=brand
  const lines=rows.map(x=>x.name+' × '+x.n+'　'+won(x.price*x.n))
  $('.lines27').textContent=lines.join('\n')
  const input=$('textarea')
  input.value=question||'이 구성으로 구매할 수 있을까요? 재고와 발송 가능한 날짜를 알려 주세요.'
  const message=()=>[input.value,'',brand,...lines,'배송비 '+won(delivery),'예상 금액 '+won(sum+delivery),location.origin+location.pathname+location.hash].join('\n')
  function update(){
   const url='mailto:'+email+'?subject='+encodeURIComponent('['+brand+'] '+rows[0].name+' 구매 문의')+'&body='+encodeURIComponent(message())
   $('.write27').href=url
  }
  input.oninput=update;update()
  $('[data-close]').onclick=()=>dialog.close()
  $('[data-copy]').onclick=async()=>{
   try{await navigator.clipboard.writeText(message());$('.copy27').textContent='복사했습니다. '+email+'로 보내 주세요.'}
   catch{const field=document.createElement('textarea');field.value=message();field.readOnly=true;dialog.append(field);field.select()}
  }
  dialog.onclose=()=>dialog.remove()
  document.body.append(dialog);dialog.showModal()
 }
 const tabs=(choices,active=0)=>`<div class="switch27">${choices.map((value,j)=>`<button type="button" aria-pressed="${active===j}" data-switch="${j}">${value}</button>`).join('')}</div>`
 function activate(root,action){
  const buttons=root.querySelectorAll('[data-switch]')
  buttons.forEach((b,j)=>b.onclick=()=>{buttons.forEach(el=>el.setAttribute('aria-pressed',b===el));action(j)})
  if(buttons.length)action([...buttons].findIndex(b=>b.getAttribute('aria-pressed')==='true'))
 }
 const desk=[
 ['무지 96쪽','한 면을 통째로 쓰는 A5','지도 한 장, 여행 스케치, 짧은 일기. 줄에 맞추지 않고 글씨 크기와 그림의 위치를 자유롭게 바꿔 보세요.','제본 방식과 내지 평량, 펜 뒷비침을 확인하고 싶습니다.'],
 ['0.5 mm · 세 자루','몸체 색으로 구분하는 세 자루','코랄, 블루, 레몬을 한 자루씩 담았습니다. 표기된 세 가지 색은 몸체 색입니다. 잉크색이 중요하다면 문의할 때 확인해 주세요.','색상별 잉크색, 잉크 종류와 리필 가능 여부를 알려 주세요.'],
 ['포레스트 · 두 칸','현관 선반에 열쇠 놓을 자리','넓은 칸에 열쇠를, 앞쪽에는 펜을 눕혀 두세요. 선반의 빈자리를 재서 아래에 입력하면 트레이를 어느 방향으로 놓을 수 있는지 알 수 있어요.','트레이의 안쪽 칸별 크기와 높이, 소재를 알려 주세요.'],
 ['다섯 가지 색 · 30개','한 권에 다섯 가지 표시','파랑은 다시 읽을 곳에, 코랄은 꼭 기억할 곳에. 색마다 6개씩 붙일 수 있습니다. 아래에서 원하는 색을 눌러 한 장에 얼마나 남는지 확인해 보세요.','스티커 한 개의 지름과 떼었다 다시 붙일 수 있는지 알려 주세요.'],
 ['여섯 줄 · 120매','한 장으로 정리하는 오늘','마친 일은 체크하고, 다음 날로 넘길 일만 골라 보세요. 한 장씩 뜯어 쓰는 형태입니다.','뒷면 점착 여부와 종이 두께를 확인하고 싶습니다.'],
 ['스테인리스 · 16 cm','한 번에 그을 수 있는 선','노트의 어느 쪽에 선을 긋느냐에 따라 필요한 자 길이가 달라집니다. 16cm를 기준으로 자주 쓰는 종이와 비교해 보세요.','실제 눈금 길이와 몸체 전체 길이, 최소 눈금 단위를 알려 주세요.'],
 ['모눈 100쪽','일주일을 일곱 칸으로','칸에 맞춰 주간 계획표를 그리거나 작은 도면을 그릴 때 편합니다. 링을 따라 표지를 뒤로 넘기면 좁은 책상에서도 한 쪽만 펼칠 수 있습니다.','모눈 한 칸의 크기와 링을 포함한 전체 폭을 알려 주세요.'],
 ['코랄 · 두 칸','키보드 옆 작은 물건을 한곳에','한쪽에 클립과 이어폰을 두고, 긴 칸에 필기구를 따로 놓아 보세요. 마우스를 움직일 공간을 남기고 실제로 쓸 수 있는 폭과 깊이를 재 주세요.','칸막이 안쪽 실측과 트레이 높이, 재질을 알려 주세요.'],
 ['줄지 96쪽','문장을 오래 적는 날','독서 기록이나 하루 일기처럼 글이 길어질 때는 가로줄이 기준이 됩니다. 날짜가 없어 며칠 쉬어도 빈 쪽을 남기지 않고 이어 쓸 수 있습니다.','가로줄 간격과 내지 평량, 뒷비침을 확인하고 싶습니다.']]
 function panel(i,wrap,visual,control,foot){
  const [cap,title,p]=desk[i]
  wrap.innerHTML=`<div class="show27">${visual}</div><div class="read27"><small>${cap}</small><h2>${title}</h2><p>${p}</p>${control}<strong class="result27" aria-live="polite"></strong><small>${foot}</small></div>`
 }
 function tryDesk(i,root){
  const paint=s=>root.querySelector('.result27').textContent=s
  if([0,6,8].includes(i)){
   const k=[0,6,8].indexOf(i)
   panel(i,root,`<div class="page27"><textarea aria-label="노트에 글을 적어 보기" maxlength="180" spellcheck="false"></textarea></div>`,tabs(['무지','모눈','줄지'],k),'속지 비교용 예시입니다. 글은 화면을 나가면 사라집니다.')
   const sheet=root.querySelector('textarea')
   sheet.placeholder=['오늘 걷고 싶은 길을 적어 보세요','이번 주에 하고 싶은 일은?','오늘 기억하고 싶은 한 문장'][k]
   activate(root,j=>{
    root.querySelector('.page27').dataset.paper=j
    paint(['코발트 · 무지 96쪽 · 48장','레몬 · 모눈 100쪽 · 50장','미드나이트 · 줄지 96쪽 · 48장'][j]+(j===k?'　선택 상품':'　비교 중'))
   })
  }else if(i===2||i===7){
   panel(i,root,`<div class="tray27">200 × 130 mm<div>${i===2?'열쇠 · 카드':'클립 · 이어폰'}</div><span>필기구</span></div>`,`<div class="space27"><label>가로 (cm)<input type="number" step=".1" min="0" max="999" value="22"></label><label>깊이 (cm)<input type="number" step=".1" min="0" max="999" value="15"></label></div>`,'외곽 크기로 비교합니다. 꺼낼 때 필요한 여유는 별도입니다.')
   root.oninput=()=>{
    const [w,h]=[...root.querySelectorAll('input')].map(e=>e.checkValidity()?e.valueAsNumber:NaN)
    const normal=w>=20&&h>=13,side=w>=13&&h>=20
    root.querySelector('.tray27').classList.toggle('rotate27',!normal&&side)
    paint(!Number.isFinite(w+h)?'가로와 깊이를 입력하세요.':normal?'가로로 놓으면 폭 '+ +(w-20).toFixed(1)+'cm, 깊이 '+ +(h-13).toFixed(1)+'cm가 남아요.':side?'90° 돌리면 놓을 수 있어요.':'가로 또는 세로 공간이 부족해요.')
   };root.oninput()
  }else if(i===3){
   const names=['파랑','노랑','분홍','초록','코랄']
   panel(i,root,`<div class="dots27">${Array.from({length:30},(_,n)=>`<button type="button" aria-pressed="false" aria-label="${names[n%5]} ${Math.floor(n/5)+1}" style="--dot:${['#5884ea','#f6d86b','#eea8bb','#45b698','#fa7956'][n%5]}"></button>`).join('')}</div>`,'<button type="button" class="reset27">처음으로</button>','색상 배치 예시입니다. 스티커의 실제 지름과 다를 수 있습니다.')
   const dots=[...root.querySelectorAll('.dots27 button')]
   const count=()=>paint('사용 '+dots.filter(b=>b.ariaPressed==='true').length+'개　/　남은 수량 '+dots.filter(b=>b.ariaPressed!=='true').length+'개')
   dots.forEach(b=>b.onclick=()=>{b.ariaPressed=b.ariaPressed!=='true';count()})
   root.querySelector('.reset27').onclick=()=>{dots.forEach(b=>b.ariaPressed='false');count()};count()
  }else if(i===4){
   panel(i,root,`<div class="tasks27"><b>TODAY</b>${['발송할 주문 확인','새 상품 사진 고르기','포장재 수량 확인','','',''].map((t,j)=>`<label><input type="checkbox" aria-label="${j+1}번째 할 일 완료"><input aria-label="할 일 ${j+1}" type="text" maxlength="28" placeholder="할 일 추가" value="${t}"></label>`).join('')}</div>`,tabs(['주 3일','주 5일','매일'],1),'하루 한 장 기준입니다. 입력 내용은 따로 저장하지 않습니다.')
   activate(root,j=>paint(['주 3장씩 40주 사용','주 5장씩 24주 사용','하루 한 장씩 120일 사용'][j]))
  }else if(i===5){
   panel(i,root,'<div class="measure27"><div></div><span>0　　　　8　　　　16 cm</span></div>',tabs(['A5 가로','A5 세로','A6 가로']),'화면은 비율 비교용이며 실물 크기가 아닙니다.')
   activate(root,j=>{const n=[148,210,105][j];root.querySelector('.measure27 div').style.width=n/210*100+'%';root.querySelector('.measure27 div').textContent=n+' mm';paint('16cm 기준 '+Math.abs(160-n)+'mm '+(160>=n?'여유':'부족'))})
  }else{
   panel(i,root,`<div class="pens27">${[0,1,2].map(n=>`<i style="--pen:${['#fa816a','#5484ed','#ffe786'][n]}"></i>`).join('')}</div>`,tabs(['코랄','블루','레몬']),'몸체 색 비교입니다. 세 자루가 한 세트입니다.')
   activate(root,j=>{root.querySelectorAll('.pens27 i').forEach((x,n)=>x.classList.toggle('lift27',n===j));paint(['코랄','블루','레몬'][j]+' 1자루 · 세트에 포함')})
  }
 }

 function more(i,drink){
  const root=q('.pd25'),form=root.querySelector('form')
  const label=drink?items[i]:goods[i][0]
  const title=drink?'묶음 비교':['속지 비교','색상 보기','크기 확인','색별 수량','메모 체험','길이 비교','속지 비교','크기 확인','속지 비교'][i]
  if(!drink){
   const head=['그림과 메모를 한 페이지에 담는 무지 노트','노트에 끼워 다니는 0.5mm 펜 세 자루','열쇠와 필기구를 구분해 두는 두 칸 트레이','책 한 권에 다섯 가지 색으로 표시하는 인덱스','하루 여섯 가지 할 일을 적고 뜯어 쓰는 메모지','A5의 가로선을 한 번에 그을 수 있는 스틸 자','표지를 뒤로 넘겨 반쪽 공간에 펼치는 모눈 노트','클립과 이어폰을 한눈에 찾는 코랄 트레이','날짜에 얽매이지 않고 이어 쓰는 줄 노트'][i]
   form.querySelector('h1').insertAdjacentHTML('afterend',`<p class="intro27">${head}</p>`)
   const body=['148 × 210 mm · 무지 96쪽','0.5 mm · 코랄 1 / 블루 1 / 레몬 1','외곽 20 × 13 cm · 포레스트','한 장 30개 · 5색 각 6개','90 × 100 mm · 6줄 · 120매','길이 16 cm · 스테인리스','148 × 210 mm · 모눈 100쪽','외곽 20 × 13 cm · 코랄','148 × 210 mm · 줄지 96쪽'][i]
   form.querySelector('.spec25').textContent=body
  }
  const demo=document.createElement('section')
  demo.className=drink?'case27':'try27'
  q('.head25').after(demo)
  const route=document.createElement('div')
  route.className='jump27'
  root.querySelector('.trail25').after(route)
  if(drink){
   const price=prices[i],per=won(Math.round(price/19.8))
   const text=[
    ['유자 한 캔과 매콤한 피자','피자의 매콤한 맛 뒤에 유자 껍질의 쌉싸름한 향이 남습니다.','유자 껍질을 가늘게 잘라 잔 위에서 살짝 비틀어 주세요.'],
    ['라임 한 캔과 타코','고기와 소스를 듬뿍 얹은 타코에는 산뜻한 라임을 곁들여 보세요.','라임 한 조각으로 잔 가장자리를 문지르고 민트 잎을 올려 보세요.'],
    ['포도 한 캔과 치즈','짭짤한 치즈와 담백한 크래커 사이에 포도의 달콤한 향을 더해 보세요.','얼음 대신 얼린 포도를 넣으면 얼음이 녹아 맛이 묽어지지 않아요.']
   ][i]

   demo.innerHTML=`<div class="box27 can26-${i}"><div class="crate27"></div><b></b></div><div class="read27"><small>330 mL　/　한 가지 맛</small><h2>몇 캔이 필요하세요?</h2><p>같은 맛으로 6캔 또는 12캔을 담습니다. 아래에서 묶음을 바꾸면 위쪽의 상품 금액과 배송비도 함께 바뀝니다.</p><div class="packs27">${[6,12].map((n,j)=>`<button type="button" data-pack="${n}"><b>${n}캔　·　${(n*.33).toFixed(2)} L</b><span>${won(price*(j+1))}</span></button>`).join('')}</div><p>한 캔은 약 ${won(Math.round(price/6))}입니다. 12캔도 한 캔 가격은 같아요.</p><strong class="result27" aria-live="polite"></strong><small>한 묶음의 구성도입니다. 실제 배송 포장은 다를 수 있습니다.</small></div>`
   const option=q('#option')
   function update(){
    const n=Number(option.value)
    const qty=q('#qty').valueAsNumber
    demo.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.pack===n))
    if(demo.querySelector('.crate27').children.length!==n)demo.querySelector('.crate27').innerHTML='<i></i>'.repeat(n)
    demo.querySelector('.box27 b').textContent='330 mL × '+n+' CAN'+(n===1?'':'S')
    demo.querySelector('.result27').textContent=q('#qty').validity.valid?qty+'세트 · 총 '+qty*n+'캔 · 배송비 포함 '+q('.sum25 output').textContent:'세트 수를 확인해 주세요.'
   }
   demo.querySelectorAll('button').forEach(b=>b.onclick=()=>{option.value=b.dataset.pack;option.dispatchEvent(new Event('input',{bubbles:true}));update()})
   form.addEventListener('input',()=>queueMicrotask(update))
   form.addEventListener('change',()=>queueMicrotask(update))
   form.querySelectorAll('.num25 button').forEach(b=>b.addEventListener('click',update))
   update()
   const pour=q('.pour25')
   const timing=[
    ['잔에 얼음을 절반만 채우세요.','유자 스파클링을 잔 벽을 따라 부어 주세요.','유자 껍질을 살짝 비틀어 잔에 올리세요.'],
    ['잔 둘레에 라임 한 조각을 문질러 주세요.','민트 잎을 손바닥으로 가볍게 쳐 향을 내세요.','얼음 위로 라임 스파클링을 천천히 부어 주세요.'],
    ['씻어서 물기를 뺀 포도 몇 알을 얼려 두세요.','얼음 대신 포도를 잔에 넣고 스파클링을 부으세요.','치즈와 크래커를 함께 곁들여 보세요.']
   ][i]
   pour.querySelector('p').insertAdjacentHTML('afterend','<ol class="steps27">'+timing.map(x=>'<li>'+x+'</li>').join('')+'</ol>')
   pour.querySelector('h2').textContent=text[0]
   pour.querySelector('p').textContent=text[1]
   const flight=q('.flights25')
   flight.querySelectorAll('a').forEach((a,k)=>a.insertAdjacentHTML('beforeend',`<span>100mL당 약 ${won(Math.round(prices[k]/19.8))}</span>`))
   q('.pPrice25 span').textContent+=' · 100mL당 약 '+per
  }else tryDesk(i,demo)
  const question=drink?'제품 뒷면 표시 사진을 받을 수 있을까요? 원재료, 알레르기, 열량·당류, 소비기한과 보관 방법을 확인하고 싶습니다.':desk[i][3]
  const info=document.createElement('section')
  info.className='info27'
  const units=drink?['6캔 · 1.98 L','12캔 · 3.96 L']:[]
  const results=[
   ['무지와 줄지는 크기가 다른가요?','둘 다 A5, 96쪽입니다. 코발트는 무지이고 미드나이트에는 가로줄이 있습니다.'],
   ['세 가지 중 하나를 고르는 건가요?','세 자루를 함께 구성했습니다. 몸체가 코랄, 블루, 레몬으로 각각 한 자루씩입니다.'],
   ['코랄과 모양이 다른가요?','두 색상 모두 외곽 20 × 13cm, 두 칸입니다. 20cm는 내부 칸 길이가 아닙니다.'],
   ['한 색만 30개인가요?','색마다 여섯 개씩 다섯 가지 색으로, 한 장에 총 30개입니다.'],
   ['몇 장이고, 한 장에 몇 줄인가요?','한 권에 120매, 한 장에 여섯 줄입니다. 매일 한 장씩 쓰면 120일 분량입니다.'],
   ['A5 세로로 한 번에 그을 수 있나요?','A5 긴 변은 21cm로 16cm보다 5cm 깁니다. 짧은 변은 14.8cm입니다.'],
   ['100쪽은 종이 100장인가요?','앞뒤 두 면을 세어 100쪽입니다. 양면 기준으로 종이 50장입니다.'],
   ['선반에 세로로 놓아도 될까요?','방향을 돌리면 폭 13cm, 깊이 20cm입니다. 위에서 물건을 꺼낼 자리도 남겨 주세요.'],
   ['매일 날짜가 인쇄돼 있나요?','날짜 없이 가로줄만 있는 속지입니다. 하루 한 쪽씩 쓰면 96일 분량입니다.']
  ]
  const faqs=drink?[['다른 맛을 섞을 수 있나요?','한 묶음은 같은 맛입니다. 유자, 라임, 포도를 각각 골라 장바구니에 담으면 한 번에 문의할 수 있습니다.'],['12캔을 고르면 더 저렴한가요?','현재 12캔 가격은 6캔의 두 배입니다. 묶음당 단가는 같으며 전체 금액에 따라 배송비가 달라집니다.']]:[results[i]]
  info.innerHTML=`<div><small>구매 전 확인</small><h2>상품 정보</h2>
  ${drink?`<dl><dt>제품명</dt><dd>${label}</dd><dt>한 캔 용량</dt><dd>330 mL</dd>${units.map((u,k)=>`<dt>${u}</dt><dd>${won(prices[i]*(k+1))}</dd>`).join('')}</dl>`:''}
  <p>${drink?'원재료와 알레르기 정보, 열량과 당류, 제조사와 소비기한은 캔 뒷면의 표시를 확인해 주세요. 아래에서 선택한 맛의 표시 사진을 요청할 수 있습니다.':'소재나 제조국, 세부 치수가 궁금하다면 아래 버튼을 눌러 주세요. 선택한 상품명과 질문을 메일에 담아 드립니다.'}</p><button type="button" class="specAsk27">${drink?'제품 뒷면 표시 요청하기 ↗':['내지 평량 문의','잉크색·리필 문의','안쪽 치수 문의','지름·접착 방식 문의','점착 여부 문의','눈금 간격 문의','모눈 간격 문의','트레이 높이 문의','줄 간격 문의'][i]+' ↗'}</button></div>
  <div><small>자주 묻는 질문</small>${faqs.concat([['배송비는 얼마인가요?','같은 쇼핑몰 장바구니의 상품 합계가 5만원 이상이면 배송비는 무료입니다. 5만원 미만은 3,200원입니다.'],['언제 받을 수 있나요?','수량과 희망 날짜를 적어 문의해 주세요. 판매 가능 여부와 발송 일정을 확인한 뒤 안내합니다.'],['교환과 반품은 어디로 문의하나요?','상품명과 교환·반품 사유를 고객센터에 알려 주세요. 발송 전 반품 주소와 비용을 확인해 주세요.']]).map(([a,b],j)=>`<details ${j?'':'open'}><summary>${a}</summary><p>${b}</p></details>`).join('')}</div>`
  root.querySelector(drink?'.flights25':'.kit25').before(info)
  info.querySelector('button').onclick=()=>{
   const n=q('#qty').checkValidity()?q('#qty').valueAsNumber:1
   const cans=drink?Number(q('#option').value):0
   open(drink?'PLOP':'Desk & Day',[{name:label+(drink?' · '+cans+'캔':''),n,price:drink?prices[i]*cans/6:goods[i][1]}],question)
  }
  if(!drink){
   const hints=['같은 글을 다른 속지에 놓고 비교해 보세요.','색을 누르면 해당 펜을 앞에 보여 줍니다.','책상 위 빈자리의 가로와 깊이를 입력하세요.','동그라미를 누르면 남은 개수가 줄어듭니다.','오늘 할 일을 적고 완료한 줄에 체크해 보세요.','A5와 A6의 한 변을 자 길이와 비교해 보세요.','속지를 바꿔 가며 같은 글을 비교해 보세요.','책상 위 빈자리의 가로와 깊이를 입력하세요.','속지를 바꿔 가며 같은 글을 비교해 보세요.']
   demo.querySelector('.read27 small:first-child').textContent=hints[i]
  }
  const destinations=[[title,demo],[drink?'맛과 향':'활용법',q(drink?'.flavor25':'.note25')],[drink?'함께 먹기':'규격·구성',q(drink?'.pour25':'.guide25')],['배송·문의',info]]
  destinations.forEach(([text,target])=>{
   const btn=document.createElement('button')
   btn.type='button';btn.textContent=text
   btn.onclick=()=>target.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
   route.append(btn)
  })
 }
 return {more,footer,open}
})()
