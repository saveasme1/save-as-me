// Shared interaction for the two portfolio shops. Pricing comes from their catalogs.
function tile25(sheet,i,label){
 const fruit=sheet==='fruit'
 const id=(fruit?['16_0','5_3','17_3','16_1','6_1','2_0']:['14_4','10_2','0_0','10_1','0_2','14_0','11_1','9_2','12_1'])[i]
 const can=fruit&&i<3
 return `<span class="crop25 ${can?'can26 can26-'+i:'still26'}" role="img" aria-label="${label}"><img src="assets/photos26/${id}.webp" alt="" decoding="async" loading="lazy" width="1000" height="1000">${can?'<span class="pack26"></span>':''}</span>`
}
function close26(k){
 return `<span class="crop25 enlarged26" style="--aim:${['51% 45%','53% 29%','24% 62%','65% 60%','29% 73%','64% 58%','21% 37%','68% 72%','50% 43%'][k]}">${image(k)}</span>`
}
function media25(slides,spinView=false){
 return `<div class="media25"><div class="frame25">${slides[0][1]}</div><div class="thumbs25">${slides.map(([label],j)=>`<button type="button" data-slide="${j}" aria-pressed="${j===0}">${label}</button>`).join('')}${spinView?'<button type="button" id="second">360° 회전</button>':''}</div></div>`
}
function order25(){
 return `<div class="num25"><label for="qty">수량</label><div><button type="button" aria-label="수량 줄이기">−</button><input id="qty" type="number" required min="1" max="99" value="1" inputmode="numeric"><button type="button" aria-label="수량 늘리기">＋</button></div></div>
 <div class="sum25" aria-live="polite"></div>
 <div class="actions25"><button type="submit" class="cta" id="add">장바구니</button><button type="submit" id="buy20" class="go">구매 문의</button></div>
 <small class="terms25">택배 3,200원 · 5만원 이상 무료 배송<br>구매 문의를 보내시면 재고와 발송일을 확인해 드립니다.</small>`
}
function bind25(slides,calc,submit,model){
 const root=q('.pd25'),qty=q('#qty'),form=root.querySelector('form'),frame=q('.frame25')
 const opts=[...root.querySelectorAll('.thumbs25 button')]
 opts.forEach((btn,j)=>btn.onclick=()=>{
   opts.forEach(el=>el.setAttribute('aria-pressed',el===btn))
   if(model!=null){spin.hidden=true;document.body.append(spin)}
   if(slides[j])frame.innerHTML=slides[j][1]
   else{
    frame.replaceChildren(spin);spin.hidden=false
    const show=()=>{if(frame.isConnected&&frame.contains(spin))window.flavor?.(model)}
    if(window.flavor)show()
    else{
     if(!script){
      script=document.createElement('script')
      script.src=compact13?'touchspin13.js':'soda.js'
      document.body.append(script)
     }
     script.addEventListener('load',show,{once:true})
     script.addEventListener('error',()=>{script=null;if(frame.isConnected)opts[0].click()},{once:true})
    }
    frame.insertAdjacentHTML('beforeend','<small class="spinHint25">좌우로 밀어 보세요</small>')
   }
 })
 const refresh=()=>{
   const n=qty.valueAsNumber
   if(!qty.checkValidity()){q('.sum25').textContent='수량을 1에서 99 사이의 정수로 입력해 주세요.';return}
   const [amount,label]=calc(n),fee=amount>=50000?0:3200
   const fmt=x=>x.toLocaleString('ko-KR')+'원'
   q('.sum25').innerHTML=`<span>${label}<b>${fmt(amount)}</b></span><span>택배 배송<b>${fee?fmt(fee):'무료'}</b></span><strong>배송비 포함 예상 금액<output>${fmt(fee+amount)}</output></strong>`
   q('#add').textContent='장바구니'
 }
 q('.num25').querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{qty.value=Math.min(99,Math.max(1,Math.floor(qty.valueAsNumber||0)+(k?1:-1)));refresh()})
 form.oninput=refresh;form.onchange=refresh
 form.onsubmit=e=>{e.preventDefault();submit(qty.valueAsNumber,e.submitter?.id==='buy20')}
 refresh()
 const go=q('.up25')
 go.onclick=()=>form.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 const seen=new IntersectionObserver(entries=>{go.hidden=entries[0].isIntersecting||form.getBoundingClientRect().top>0})
 seen.observe(form)
 if(bind25.previous)bind25.previous.disconnect()
 bind25.previous=seen
}
function deskDetail25(i){
 const [name,price,category,spec,,,other]=goods[i]
 const pages=[
 ['글씨 옆에 그림을 그려도 좋은 무지 노트','종이를 가로로 돌려 지도를 그리고, 빈자리에 그날의 일을 적어 보세요. 날짜 칸도 가로줄도 없이 한 면을 온전히 쓸 수 있어요.','148 × 210 mm','무지 96쪽 · 1권','첫 장에 목차를 만들고, 나중에 다시 보고 싶은 쪽에만 색 점을 붙여 두세요.',0,'#dce6ff'],
 ['세 자루를 나란히, 클립으로 쏙','자주 쓰는 세 자루를 따로 챙기는 대신, 오늘 쓸 펜을 노트 앞장에 끼워 두세요. 작은 필기에도 쓰기 좋은 0.5 mm 굵기입니다.','0.5 mm','코랄 · 블루 · 레몬 각 1자루','세 가지 색은 펜 몸체 색상입니다. 투명한 클립 덕분에 나란히 꽂아도 색이 보여요.',1,'#ffe8da'],
 ['열쇠는 안쪽에, 펜은 앞쪽에','좁은 칸에 펜을 눕혀 두면 열쇠를 집을 때마다 펜이 함께 굴러오지 않아요. 넓은 칸에는 자주 꺼내는 작은 소지품을 놓아 보세요.','200 × 130 mm','포레스트 · 2칸 · 1개','가로 20cm, 세로 13cm의 자리를 미리 재 보세요. A5 용지보다 긴 변이 1cm, 짧은 변이 1.8cm 짧습니다.',null,'#c9ebdb'],
 ['다시 펼칠 곳에 동그라미 하나','책 한 권을 읽으면서 다시 읽을 문장, 찾아볼 단어, 옮겨 적을 구절을 색으로 구분해 보세요. 목차 옆에 같은 색을 붙여 두면 다음에 찾기 쉬워요.','5색 × 6개','원형 스티커 30개 · 1장','파랑, 노랑, 분홍, 초록, 코랄. 매번 같은 색으로 표시하면 나만의 작은 목차가 생깁니다.',2,'#f9e4ec'],
 ['오늘 할 일은 여섯 줄 안에','맨 위에 오늘 꼭 마칠 일부터 적어 보세요. 한 장씩 뜯어 쓰면 아래쪽에서 노란색과 분홍색 종이가 차례로 나타납니다.','90 × 100 mm','한 장에 6줄 · 120매 · 1권','하루에 한 장씩, 주 5일 쓴다면 24주 동안 쓸 수 있는 분량입니다.',null,'#e0efff'],
 ['노트 한 쪽을 가로지르는 길이','A5 노트의 짧은 쪽은 14.8cm입니다. 16cm 자를 한 번 대면 왼쪽 끝부터 오른쪽 끝까지 선을 이어 그릴 수 있어요.','16 cm','스테인리스 · 1개','한쪽 끝에 구멍이 있어 끈을 달거나 책상 앞 고리에 걸어 둘 수 있습니다.',3,'#e1e8ef'],
 ['책상을 작게 쓰는 날의 모눈 노트','표지를 뒤로 넘겨 한 쪽만 펼쳐 보세요. 좁은 카페 테이블에서도 노트 옆에 커피 한 잔 놓을 자리가 남습니다.','148 × 210 mm','모눈 100쪽 · 1권','모눈을 따라 일곱 칸을 그리면 일주일 계획표가 됩니다. 다음 쪽에는 가구 배치를 그려 보세요.',4,'#fcf4bb'],
 ['책상 위를 두 칸으로 나눠 보세요','자주 쓰는 펜 한 자루는 앞쪽에, 잃어버리기 쉬운 이어폰과 작은 클립은 넓은 칸에 담아 보세요. 밝은 코랄색 위에 작은 물건도 눈에 띕니다.','200 × 130 mm','코랄 · 2칸 · 1개','키보드 옆에 둘 때는 가로 20cm, 세로 13cm 정도의 공간이 필요합니다.',null,'#ffdfd4'],
 ['하루를 한 줄씩 적는 노트','매일 쓰지 않아도 괜찮아요. 날짜가 인쇄되어 있지 않아 지난번에 쓴 글 바로 아래부터 이어 쓸 수 있습니다.','148 × 210 mm','줄지 96쪽 · 1권','줄에 맞춰 긴 글을 쓰기 좋아요. 한 쪽에 하루씩 적는다면 모두 96일을 기록할 수 있습니다.',5,'#dae0ef']]
 const [title,lead,size,unit,tip,macro,paper]=pages[i]
 const scene=['스케치북을 펼쳐 놓은 책상','여러 가지 색의 필기구','펜을 분류해 둔 책상','종이와 클립의 색 조합','할 일 목록을 적은 책상','도면과 제도 도구','달력과 모눈 종이','필통과 노트가 놓인 책상','가로줄을 따라 기록하는 모습'][i]
 const photo=()=>tile25('desk',i,scene+' · 연출 참고')
 const slides=[['제품 전체',image(i)],['확대 보기',close26(i)],['활용 참고',photo()]]
 const stack=[0,6,8].includes(i)?[0,6,8]:[2,7].includes(i)?[2,7]:[]
 const color=['코발트 · 무지','','포레스트','','','','레몬 · 모눈','코랄','미드나이트 · 줄지']
 const example=photo()
 const together=[other, ...([0,6,8].includes(i)?[3,5]:[0,6,8])].filter((x,j,a)=>x!==i&&a.indexOf(x)===j).slice(0,3)
 document.title=name+' | Desk & Day'
 main.innerHTML=`<article class="pd25 dd25" data-sku="${i}" data-word="${['DAILY','TRIO','POCKET','DOTS','TODAY','STEEL','GRID','POCKET','NIGHT'][i]}" style="--paper:${paper}">
 <a class="trail25" href="#list">← 전체 상품　 /　 ${cats[category]}</a>
 <div class="head25">${media25(slides)}
 <form><small class="brand25">DESK & DAY　 /　0${i+1}</small><h1>${name}</h1><strong class="price25">${won(price)}</strong>
 <p class="spec25">${spec}</p>
 ${stack.length?`<div class="choices25">${stack.map(k=>`<a href="#p${k}" ${k===i?'aria-current="page"':''}>${color[k]}</a>`).join('')}</div>`:''}
 ${order25()}</form></div>
 <section class="note25"><div><small>DESK NOTES　/　0${i+1}</small><h2>${title}</h2><p>${lead}</p></div>${example}</section>
 <section class="guide25"><div><small>SIZE & DETAILS</small><h2>크기와 구성</h2><dl><dt>상품명</dt><dd>${name}</dd><dt>규격</dt><dd>${size}</dd><dt>구성</dt><dd>${unit}</dd></dl><p>${tip}</p><small>활용 사진은 연출 참고용입니다. 실제 구성은 위 목록을 확인해 주세요.</small></div>
 ${[0,6,8].includes(i)||i===1?close26(i):[2,7].includes(i)?`<a href="#p${i===2?7:2}">${image(i===2?7:2)}<b>${i===2?'코랄':'포레스트'} 색상 보기 ↗</b></a>`:`<div class="measured25">${image(i)}<b>↔　${size}</b></div>`}</section>
 ${stack.length===3?`<section class="papers25"><small>CHOOSE YOUR PAPER</small><h2>같은 A5, 다른 속지</h2><p>무지·모눈·줄지의 차이를 보여 주는 예시입니다.</p><div>${stack.map(k=>`<a href="#p${k}" ${k===i?'aria-current="page"':''}>${`<span class="paper26 pattern26-${k}" aria-label="속지 배열 예시"></span>`}<b>${color[k]}</b><span>${goods[k][3].split('· ')[1]} · ${won(goods[k][1])}</span></a>`).join('')}</div></section>`:''}
 <div class="kit25"><b>같이 쓰기 좋은 문구</b><a href="#kit">예산에 맞춰 세트 만들기 ↗</a></div><section class="grid related25">${cards(together)}</section>
 <button class="up25" hidden>수량 선택하기 ↑</button></article>`
 bind25(slides,n=>[n*price,'상품 금액 · '+n+([0,4,6,8].includes(i)?'권':i===1?'세트':i===3?'장':'개')],(n,buy)=>{
  if(buy)return pay({[i]:n},false)
  if((bag[i]||0)+n>99){q('#add').textContent='최대 99개';return}
  bag[i]=(bag[i]||0)+n;save();location.hash='bag'
 })
 store27.more(i,false)
 q('.frame25').dataset.word=q('.dd25').dataset.word
}
function popDetail25(i){
 const taste=['유자','라임','포도'],eng=['YUZU','LIME','GRAPE'],swatches=['#ffcc34','#bcf345','#c8adff']
 const facts=[
 ['껍질 향이 남는 유자','첫 모금은 새콤하고, 끝에 유자 껍질의 쌉싸름한 향이 남아요.','매콤한 피자 한 조각과','잔에 얼음을 반쯤 채워 유자 스파클링을 천천히 따르세요. 얇게 깎은 유자 껍질을 살짝 비틀어 올리면 향이 한층 선명해집니다.','쌉싸름한 끝맛',[4,3,2]],
 ['라임의 산뜻한 첫맛','라임을 반으로 잘랐을 때처럼 산뜻해요. 단맛이 입에 오래 남지 않는 쪽을 좋아한다면 라임을 골라 보세요.','갓 구운 타코 곁에','라임 한 조각을 잔 가장자리에 문지른 뒤 얼음과 민트를 넣어 보세요. 마지막에 라임 스파클링을 부으면 민트 향이 은은하게 올라옵니다.','또렷한 산미',[5,1,3]],
 ['달콤한 한 잔이 생각날 때','잘 익은 포도를 떠올리게 하는 단맛이 먼저 느껴져요. 신맛은 세 가지 중 가장 부드럽습니다.','치즈와 크래커 한 접시','포도 몇 알을 미리 얼려 얼음 대신 넣어 보세요. 얼음이 녹아 맛이 묽어질 걱정 없이 천천히 마시기 좋습니다.','부드러운 단맛',[2,5,1]]]
 const [title,lead,dish,pour]=facts[i],unit=prices[i],can=items[i]
 const pack=k=>tile25('fruit',k,items[k]+' 330 mL')
 const drink=k=>tile25('fruit',k+3,['시트러스 음료 연출 사진','라임과 민트 음료 연출 사진','포도송이 사진'][k])
 const slides=[['제품 사진',pack(i)],['곁들이는 법',drink(i)]]
 document.title=can+' 330 mL | PLOP'
 main.innerHTML=`<article class="pd25 fizz25" data-word="${eng[i]}" style="--paper:${swatches[i]}">
 <a class="trail25" href="#list">← 모든 맛 보기</a>
 <div class="head25">${media25(slides,true)}
 <form><small class="brand25">PLOP　 /　 ${eng[i]} SODA　 ·　 330 mL</small><h1>${can}</h1>
 <div class="pPrice25"><strong class="price25">${money(unit)}</strong><span>한 캔 약 ${money(Math.round(unit/6))}</span></div>
 <p class="spec25">${lead}</p>
 <div class="choices25">${taste.map((v,j)=>`<a href="#p${j}" ${i===j?'aria-current="page"':''}><i style="background:${swatches[j]}"></i>${v}</a>`).join('')}</div>
 <label class="pack25">한 세트 구성<select id="option"><option value="6">6캔　 ·　1.98 L</option><option value="12">12캔　·　3.96 L</option></select></label>
 ${order25()}</form></div>
 <section class="flavor25"><div><small>FLAVOUR　 /　0${i+1}</small><div class="name25">${eng[i]}.</div><h2>${title}</h2></div>
 <div class="meter25">${facts[i][5].map((a,k)=>`<div><b>${['산미','단맛','쌉쌀함'][k]}</b><span aria-label="5점 중 ${a}점">${[1,2,3,4,5].map(z=>`<i class="${z<=a?'on25':''}"></i>`).join('')}</span></div>`).join('')}<p>맛을 고를 때 참고하는 상대적인 표시입니다. 당류나 산도의 측정값은 아닙니다.</p></div></section>
 <section class="pour25">${drink(i)}<div><small>PAIRING　 /　 ${eng[i]}</small><h2>${dish}</h2><p>${pour}</p><small>사진은 곁들임 예시입니다. 선택한 맛의 캔 음료만 배송됩니다.</small></div></section>
 <section class="flights25"><h2>내 취향에 맞는 한 캔</h2><div>${taste.map((v,k)=>`<a href="#p${k}" ${k===i?'aria-current="page"':''}>${pack(k)}<b>${v} · ${facts[k][4]}</b><span>6캔 ${money(prices[k])}</span></a>`).join('')}</div></section>
 <button class="up25" hidden>구성 선택하기 ↑</button></article>`
 const option=q('#option'),price=()=>unit*Number(option.value)/6
 bind25(slides,n=>{
   const count=n*Number(option.value)
   q('.price25').textContent=money(price())
   return [price()*n,'총 '+count+'캔 · '+(count*.33).toFixed(2)+' L']
 },(n,buy)=>{
   const label=option.value+'캔',row={i,label,n,unit:price()}
   if(buy)return store27.open('PLOP',[{name:can+' · '+label,price:price(),n}])
   const match=bag.find(b=>b.i===i&&b.label===label)
   if(match&&match.n+n>99){q('#add').textContent='최대 99세트';return}
   if(match)match.n+=n;else bag.push(row)
   save();location.hash='bag'
 },i)
 store27.more(i,true)
 q('.frame25').dataset.word=eng[i]
 const sets=document.createElement('div')
 sets.className='sets28'
 sets.innerHTML=[6,12].map((n,j)=>`<button type="button" value="${n}"><b>${n}캔</b> · ${(n*.33).toFixed(2)} L<span>${money(unit*(j+1))}</span></button>`).join('')
 q('.pack25').after(sets)
 const sync=()=>{
  for(const button of sets.children)button.setAttribute('aria-pressed',button.value===option.value)
 }
 sets.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  option.value=button.value
  option.dispatchEvent(new Event('input',{bubbles:true}))
 }
 option.addEventListener('input',sync)
 sync()
 q('.num25 label').textContent='세트 수'
}
