const compact13=matchMedia('(max-width:1000px),(pointer:coarse)').matches||navigator.connection?.saveData,mediaPath13=compact13?'assets/lite/':'assets/'
const [key,brand,title,line,tag,story,items,prices,notes,info]=catalog
const food=items.length===6,press=key==='press',soda=key==='soda',q=s=>document.querySelector(s),main=q('main'),spin=q('#spin'),money=v=>v.toLocaleString('ko-KR')+'원',esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const menu=food?'메뉴':'컬렉션',bagName=key==='forno'?'장바구니':food?'내 식탁':'장바구니',storage='saveas6-'+key
let bag=[],script
try{bag=JSON.parse(localStorage.getItem(storage)||'[]')}catch{}
function photo(i,alt){
 if(soda&&i&&window.tile25)return '<div class="pic">'+tile25('fruit',i-1,alt)+'</div>'

 let n=food?3:2,x=i%n,y=Math.floor(i/n),rect=[x/n,y/n,1/n,1/n]
 if(key==='miel')rect=[[0,0,.666,.297],[.666,0,.334,.297],[0,.297,.333,.246],[.333,.297,.333,.246],[.666,.297,.334,.246],[0,.543,.333,.226],[.333,.543,.333,.226],[0,.769,.5,.231],[.667,.544,.333,.456]][i]
 const [l,t,w,h]=rect
 if(key==='miel')return '<div role="img" aria-label="'+alt+'" class="pic bakery"><i style="--ratio:'+w/h+';--w:'+101/w+'%;--h:'+101/h+'%;--x:'+(-.5-l*101/w)+'%;--y:'+(-.5-t*101/h)+'%"></i></div>' 
 return '<div role="img" aria-label="'+alt+'" class="pic"><i style="width:'+101/w+'%;height:'+101/h+'%;left:'+(-.5-l*101/w)+'%;top:'+(-.5-t*101/h)+'%"></i></div>'
}
const categories={forno:['화덕피자','파스타·사이드'],dam:['메밀국수','곁들임'],miel:['베이커리','브런치·커피']}
function grid(start=0,count=items.length,exclude=-1){return '<div class="grid">'+items.map((v,i)=>i===exclude||i<start||i>=start+count?'':'<a class="item" href="#p'+i+'">'+photo(i+1,v)+'<div><b>'+v+'</b><span>'+money(prices[i])+'</span></div><small>'+notes[i]+'</small></a>').join('')+'</div>'}
function intro(){return '<section class="feature">'+photo(0,brand)+'<div class="copy"><small>'+tag+'</small><h1>'+title+'</h1><p>'+line+'</p><a class="cta" href="#list">'+menu+' 둘러보기　↗</a></div></section>'}
function editorial(){return '<section class="feature story">'+photo(food?7:2,'브랜드 이야기')+'<div class="copy"><small>OUR STORY</small><h2>'+line+'</h2><p>'+story+'</p><a href="#about">더 알아보기　→</a></div></section>'}
function list(home=false){return '<section class="wrap"><div class="row"><h2>'+(home?(food?'오늘의 추천':'Collection'):'전체 '+menu)+'</h2>'+(home?'<a href="#list">전체 보기　↗</a>':'')+'</div>'+(!home?'<div class="filters"><input id="find" placeholder="'+menu+' 검색" aria-label="검색">'+(food?'<select id="group" aria-label="분류"><option>전체</option>'+categories[key].map(v=>'<option>'+v+'</option>').join('')+'</select>':'')+'<select id="sort" aria-label="정렬"><option>추천순</option><option>낮은 가격순</option><option>높은 가격순</option></select></div>':'')+grid(0,home?3:items.length)+'<p hidden id="empty">일치하는 항목이 없습니다.</p></section>'}
function about(){return '<section class="feature story">'+photo(food?8:0,brand)+'<div class="copy"><small>'+tag+'</small><h2>'+line+'</h2><p>'+story+'</p><b>'+info+'</b></div></section><section class="wrap"><h2>'+(key==='forno'?'주문 안내':food?'방문 안내':'이용 안내')+'</h2>'+faq()+'<a class="cta" href="#list">'+menu+' 보기 →</a></section>'}
function faq(){return (food?[[key==='forno'?'수령 안내':'방문 시간',key==='forno'?'피자는 냉동 배송 또는 매장 수령을 선택할 수 있습니다. 그 외 메뉴는 매장 수령만 가능합니다.':info+' · 방문 전 영업시간을 확인해 주세요.'],['메뉴 구성','메뉴를 골라 내 식탁에 담고, 인원수에 맞춰 한 사람당 예상 금액을 확인할 수 있습니다.'],['알레르기 안내','메뉴 설명에는 일부 재료만 표시됩니다. 식품 알레르기가 있다면 주문 전에 매장에 확인해 주세요.']]:[['배송비','주문 금액 50,000원 이상은 무료 배송이며, 그 외 배송비는 3,200원입니다.'],['상품 안내',info],['주문 확인','장바구니에서 수량과 옵션별 금액을 확인하고 주문 내역을 인쇄하거나 PDF로 저장할 수 있습니다.']]).map(([a,b])=>'<details><summary>'+a+'</summary><p>'+b+'</p></details>').join('')}
function gallery(i){
 const captions=soda?['과일의 빛깔','한 잔의 탄산','한 손에 잡히는 크기']:press?['종이와 잉크의 질감','손에 들었을 때','인쇄물 구성']:['가까이서 본 마감','착용 모습','선물 포장']
 const messages=soda?['유자 껍질의 향을 살리려면 얼음을 반만 채우고 잔을 기울여 천천히 따라 보세요.','라임 한 조각을 잔 가장자리에 문지르고 민트 잎을 살짝 쳐서 얹어 보세요.','차갑게 얼린 포도 몇 알을 얼음 대신 넣으면 마지막 한 모금까지 진하게 즐길 수 있습니다.']:press?['앞면에는 짧은 인사를, 뒷면에는 손글씨를 남겨 보세요. 밝은 글자가 짙은 바탕에서 선명하게 드러납니다.','상호를 한 줄로 배치하고 사방에 여백을 남겼습니다. 짧은 이름일수록 글자가 크게 인쇄됩니다.','벽에 붙였을 때 시선이 먼저 닿는 곳에 큰 기호를 배치했습니다. 이름이나 전시 제목은 위쪽 한 줄에 담아 보세요.']:['흑진주를 한 바퀴 감싼 금빛 테두리가 옆모습에 작은 빛을 더합니다. 한 쌍으로 구성됩니다.','기본 길이는 42cm입니다. 목선이 높은 옷을 입을 때는 여유 체인으로 최대 3cm 길게 연출할 수 있습니다.','한쪽 끝을 열어 둬 밴드 사이로 피부가 살짝 보입니다. 호수에 맞게 착용하고 양쪽 끝을 무리하게 벌리지 마세요.']
 return '<section class="essay"><small>'+['01','02','03'][i]+'　 /　 '+brand+'</small><h2>'+items[i]+'</h2><p>'+messages[i]+'</p><div class="photos">'+captions.map((v,j)=>'<figure><button type="button" data-enlarge aria-label="'+v+' 확대"><div class="pic"><i style="background-image:url(assets/lite/'+key+'-detail.webp);width:304%;height:304%;left:'+(-1-100.95*j)+'%;top:'+(-1-100.95*i)+'%"></i></div></button><figcaption><small>DETAIL　0'+(j+1)+'　 /　사진 확대 ＋</small>'+v+'<em>'+text8(i,j)+'</em></figcaption></figure>').join('')+'</div><dialog><button type="button" aria-label="닫기">닫기 ×</button><div id="zoom"></div></dialog></section>'
}
function detail(i){
 let opts=food?['기본']:soda?['6캔','12캔']:press?['코발트','크림','오렌지']:['기본 포장','선물 상자 (+3,000원)']
 let spec=food?categories[key][i<3?0:1]:soda?'330 mL / CAN':press?['148 × 100 mm','90 × 50 mm','297 × 420 mm'][i]:['지름 8 mm · 한 쌍','길이 42 cm · 조절 체인 3 cm','오픈형 · 12호 기준'][i]
 main.innerHTML='<section class="wrap"><a href="#list">← 전체 '+menu+'</a><div class="detail"><div><div id="visual">'+photo(i+1,items[i])+'</div><div class="views"><button id="original">'+(food?'메뉴 사진':'제품 사진')+'</button><button id="second">'+(food?'주방 풍경':soda?'360° 회전':press?'인쇄 미리보기':'착용 사진')+'</button></div></div><form><small>'+spec+'</small><h2>'+items[i]+'</h2><p>'+notes[i]+'</p><strong>'+money(prices[i])+'</strong>'+(press?'<label>인쇄 문구<input id="custom" required maxlength="12" value="'+['HELLO','FORM','FORM / 03'][i]+'"></label>':'')+(!food?'<label>'+(soda?'구성':press?'색상':'포장')+'<select id="option">'+opts.map(v=>'<option>'+v+'</option>').join('')+'</select></label>':'')+'<label>수량<input type="number" value="1" min="1" max="99" required id="qty"></label><button class="cta">'+bagName+'에 담기　<output></output></button></form></div>'+(food?'':story8(i,spec)+gallery(i))+'<section class="feature story">'+photo(food?8:0,line)+'<div class="copy"><small>'+tag+'</small><h2>'+line+'</h2><p>'+story+'</p><b>'+spec+'</b></div></section>'+faq()+'<h2>함께 보기</h2>'+grid(0,items.length,i)+'</section>'
 main.querySelectorAll('[data-enlarge]').forEach(b=>b.onclick=()=>{q('#zoom').innerHTML=b.innerHTML;q('dialog').showModal()})
 if(q('dialog'))q('dialog button').onclick=()=>q('dialog').close()
 const form=q('form'),opt=q('#option'),txt=q('#custom'),v=q('#visual'),qty=q('#qty')
 const price=()=>prices[i]+(opt?.selectedIndex?(soda?prices[i]:press?0:3000):0)
 function update(){
 q('output').textContent=qty.validity.valid?money(price()*qty.value):'수량 확인'
 if(txt){txt.setCustomValidity(txt.value.trim()?'':'인쇄 문구를 입력하세요.')
 const sheet=q('.paper')
 if(sheet){sheet.style.background=['#163ce4','#faedcf','#ff5920'][opt.selectedIndex];sheet.style.color=opt.selectedIndex?'#161516':'white';sheet.querySelector('b').textContent=txt.value;sheet.querySelector('b').style.fontSize=Math.min(21,81/Math.max(1,txt.value.length))+'cqw'}}
 }
 q('#original').onclick=()=>{spin.hidden=true;document.body.append(spin);v.innerHTML=photo(i+1,items[i])}
 q('#second').onclick=()=>{
 if(soda){
 v.replaceChildren(spin);spin.hidden=false
 function useModel(){
  if(!v.isConnected||!v.contains(spin))return
  if(window.flavor)window.flavor(i)
  else {spin.hidden=true;document.body.append(spin);v.innerHTML=photo(i+1,items[i])}
 }
 if(window.flavor)useModel()
 else {
  if(!script){
   script=document.createElement('script');script.src=compact13?'touchspin13.js':'soda.js'
   script.addEventListener('error',()=>{script=null},{once:true});document.body.append(script)
  }
  if(script.dataset.loaded)useModel()
  else {
   script.onload=()=>{script.dataset.loaded='1';useModel()}
   script.onerror=useModel
  }
 }
 }else if(press){v.innerHTML='<div class="proof"><div class="paper type'+i+'"><span>✳</span><b></b></div></div>';update()}
 else if(food)v.innerHTML=photo(7,'주방 풍경')
 else v.innerHTML=main.querySelectorAll('[data-enlarge]')[1].innerHTML
 }
 if(press)opt.selectedIndex=i;individual9(i)
 form.oninput=()=>{if(press&&!q('.paper'))q('#second').click();update()};update()
 form.onsubmit=e=>{e.preventDefault();let label=[opts[opt?.selectedIndex||0],txt?.value.trim()].filter(Boolean).join(' / '),n=+qty.value,match=bag.find(b=>b.i===i&&b.label===label)
 if(e.submitter?.id==='buy20'){checkoutShop20([{i,label,n,unit:price()}]);return}
 if(match&&match.n+n<=99)match.n+=n;else bag.push({i,label,n,unit:price()})
 save();location.hash='bag'}
}
function save(){try{localStorage.setItem(storage,JSON.stringify(bag))}catch{}}
function cart(review){
 const total=bag.reduce((a,b)=>a+b.unit*b.n,0),ship=total<50000&&total&&!food?3200:0
 main.innerHTML='<section class="wrap narrow"><h2>'+(review?(food?'인원별 금액':'주문서 미리보기'):bagName)+'</h2>'+(!bag.length?'<p>아직 담은 항목이 없습니다.</p>':bag.map(({i,label,n,unit,proof},j)=>'<div class="entry">'+(proof&&/^data:image\/jpeg;base64,[\w+/=]+$/.test(proof)?'<img src="'+proof+'" alt="편집한 시안">':photo(i+1,items[i]))+'<div><a href="#p'+i+'">'+items[i]+'</a><p>'+esc(label)+'</p>'+(review?n+'개':'<button data-index="'+j+'" data-d="-1" aria-label="줄이기">−</button> '+n+' <button data-index="'+j+'" data-d="1" aria-label="늘리기">＋</button> <button data-index="'+j+'" data-d="0">삭제</button>')+'</div><b>'+money(unit*n)+'</b></div>').join('')+(food?'<label>식사 인원<select id="person">'+Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'명</option>').join('')+'</select></label><p id="share"></p>':'<p>상품 금액 '+money(total)+'　배송비 '+money(ship)+'</p>')+'<h3>합계　'+money(total+ship)+'</h3>'+(review?'<p>'+(food?'메뉴 금액 기준 · 배송비 별도':'선택한 상품과 옵션을 확인해 주세요.')+'</p><button class="cta" id="print">인쇄 / PDF 저장</button>　<a href="#bag">수정</a>':'<a class="cta" href="#review">'+(food?'인원별 금액 보기':'주문서 확인')+' →</a>'))+'<p><a href="#list">← '+menu+' 더 보기</a></p></section>'
 main.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>{let j=+b.dataset.index,d=+b.dataset.d;if(!d)bag.splice(j,1);else bag[j].n=Math.max(1,Math.min(99,bag[j].n+d));save();render()})
 if(q('#person')){let a=q('#person');a.value=String(people);a.onchange=()=>{people=+a.value;q('#share').textContent='한 사람당 약 '+money(Math.round(total/people))};a.onchange()}
 if(q('#print'))q('#print').onclick=()=>window.print()
 if(bag.length){
 const link=main.querySelector('#print,a[href="#review"]')
 link.insertAdjacentHTML('beforebegin','<button class="cta goCart20">주문하기 →</button> '+(key==='forno'&&bag.some(r=>r.i>=3)?'<p>피자 이외의 메뉴를 담으면 매장 수령만 가능합니다.</p>':''))
 if(soda){
  q('.goCart20').textContent='장바구니 상품 문의 →'
  q('.goCart20').onclick=()=>store27.open(brand,bag.map(r=>({name:items[r.i]+' · '+r.label,price:r.unit,n:r.n})))
 }else q('.goCart20').onclick=()=>checkoutShop20(bag,true)
 }
}
let people=2
function render(){dispose7();if(soda)document.title='PLOP — 과일 스파클링';
 main.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});dispose7=()=>{};
 spin.hidden=true;document.body.append(spin)
 const page=location.hash.slice(1),i=Number(page.slice(1));document.body.classList.toggle('home7',['','home','maker'].includes(page))
 q('header').innerHTML='<a class="brand" href="#home">'+brand+'</a><nav><a href="#list">'+menu+'</a><a href="#about">'+(key==='forno'?'이야기':food?'매장 안내':'브랜드')+'</a></nav><a href="#bag">'+bagName+' ('+bag.reduce((a,b)=>a+b.n,0)+')</a>'
 if(/^p[0-5]$/.test(page)&&items[i]){if(soda&&window.popDetail25)popDetail25(i);else{detail(i);detail11(i);enhance20(i)}}
 else if(['bag','review'].includes(page))cart(page==='review')
 else if(page==='about')main.innerHTML=(key==='forno'?heritage20():'')+about()
 else if(page==='list'){
 main.innerHTML=list()
 function filter(){let count=0;main.querySelectorAll('.item').forEach((a,j)=>{const g=q('#group')?.selectedIndex,s=q('#sort').selectedIndex;a.hidden=!!((g&&g!==(j<3?1:2))||!a.textContent.includes(q('#find').value.trim()));a.style.order=s?prices[j]*(s===1?1:-1):j;if(!a.hidden)count++});q('#empty').hidden=!!count}
 main.querySelectorAll('input,select').forEach(a=>a.oninput=filter)
 }else {scene7();stories11()}
 q('footer').innerHTML=soda?'<a href="#home">PLOP ↑</a><a href="#list">전체 상품</a><a href="#bag">장바구니</a>'+store27.footer():'<a href="#home">'+brand+' ↑</a><a href="#about">'+(food?info:'배송·이용 안내')+'</a><a href="work.html#stores">SAVE AS　↗</a>'
 wireVideos12(main);window.scrollTo(0,0)
}
let dispose7=()=>{}
function scene7(){
 const hero=q('main'),one=s=>hero.querySelector(s),all=s=>[...hero.querySelectorAll(s)]
 const photo7=(i)=>photo(i+1,items[i])
 const link7=(i)=>'<a href="#p'+i+'">'+items[i]+'　↗</a>'
 const play7=(src)=>'<video playsinline muted loop preload="none" aria-label="브랜드 영상" poster="assets/lite/'+src+'.jpg" src="'+mediaPath13+src+'.mp4"></video><button class="movieKey" aria-label="영상 일시 정지">Ⅱ</button>'
 const videoInit=()=>{const movie=one('video'),key=one('.movieKey');function state(){key.textContent=movie.paused?'▶':'Ⅱ';key.setAttribute('aria-label',movie.paused?'영상 재생':'영상 일시 정지')};movie.muted=true;movie.onplay=movie.onpause=state;if(navigator.connection?.saveData||matchMedia('(prefers-reduced-motion:reduce)').matches)movie.pause();else movie.play().catch(state);state();key.onclick=()=>movie.paused?movie.play().catch(state):movie.pause()
 let resume=false
 const watch=new IntersectionObserver(([e])=>{if(!e.isIntersecting&&!movie.paused){resume=true;movie.pause()}else if(e.isIntersecting&&resume){resume=false;movie.play().catch(state)}})
 watch.observe(movie);dispose7=()=>watch.disconnect()}
 if(soda){
 hero.innerHTML=`<section class="fly7" data-mode="intro"><canvas tabindex="0" aria-label="탄산 터널. 키보드 좌우 화살표 또는 드래그로 캔 이동"></canvas>
 <div class="pitch"><small>✳　SPARKLING ARCADE　 /　01</small><h1>POP<br>RUSH<span>!</span></h1><p>30초, 과일을 잡아라!</p><button class="play">▶　게임 시작</button><a class="shopNow" href="#p0">이 맛 보러 가기 ↗</a></div>
 <div class="flavs"><b class="flavour"></b><button aria-label="유자"></button><button aria-label="라임"></button><button aria-label="포도"></button></div>
 <div class="meter"><b>TIME　<span class="seconds">30</span></b><div><i class="bar7"></i></div><b class="points">0000</b><button class="freeze">일시 정지</button><button class="exit">종료</button></div>
 <div class="keys7"><button class="left7" aria-label="왼쪽">←</button><span>좌우로 드래그하거나 방향키로 이동</span><button class="right7" aria-label="오른쪽">→</button></div><div class="hit"></div>
 <div class="finish7"><small>TIME UP!</small><b class="result"></b><button class="again">다시 도전 ↻</button><a href="#list">세 가지 맛 보기 ↗</a></div></section>`+list(true)
 const root=one('.fly7')
 function start(){if(!root.isConnected)return;try{dispose7=window.startFlight7(root)}catch(e){root.classList.add('offline');one('.play').textContent='3D를 사용할 수 없습니다';one('.play').disabled=true;root.append(photo(0,brand))}}
 function loadGame13(){
  if(root.dataset.loading)return
  root.dataset.loading='true'
  if(window.startFlight7){start();return}
  const script=document.createElement('script');script.src='assets/arcade7.js'
  const launch=one('.play'),label=launch.textContent
  launch.disabled=true;launch.textContent='게임 준비 중…'
  script.onload=()=>{launch.textContent=label;launch.disabled=false;start()}
  script.onerror=start;document.body.append(script)
 }
 root.loadGame13=loadGame13
 const gameView13=new IntersectionObserver(([e])=>{if(e.isIntersecting&&e.intersectionRatio>=.25){gameView13.disconnect();loadGame13()}},{threshold:[.25]})
 gameView13.observe(root);dispose7=()=>gameView13.disconnect()
 }else if(key==='pearl'){
 hero.innerHTML=`<section class="salon"><div class="wall"><small>N° 01　/　NOIR</small><h1>Quiet<br><i>Lustre</i></h1><p>빛을 머금은 흑진주</p><a href="#list">컬렉션 전체 보기　→</a></div><div class="showcase">${play7('lustre')}</div><div class="catalogue"><small>THE COLLECTION　 /　03</small>${items.map((n,i)=>'<a href="#p'+i+'">'+photo7(i)+'<span>0'+(i+1)+'<b>'+n+'</b>'+money(prices[i])+'</span>↗</a>').join('')}</div></section><div class="styling">${photo(0,brand)}<div><small>THE PORTRAIT</small><h2>작은 빛 하나로.</h2><p>${story}</p>${link7(0)}</div></div>`
 videoInit()
 }else if(key==='forno'){
 hero.innerHTML=`<section class="cinema">${play7(compact13?'oven10':'oven20')}<div class="cinTitle"><small>CUCINA A LEGNA　 /　 SEOUL</small><h1>Forno <i>Sera</i></h1><p>화덕에서 갓 구운 피자와 파스타로 차린 저녁.</p><a href="#list">오늘의 메뉴 보기　↗</a></div><div class="strip7"><span>FORNO SERA　 /　 PIZZA</span><span>${info}</span></div></section>
 <section class="courses"><div><small>LA CARTA</small><h2>Dinner</h2>${items.map((n,i)=>'<a data-course="'+i+'" href="#p'+i+'"><em>0'+(i+1)+'</em><b>'+n+'</b>'+money(prices[i])+' ↗</a>').join('')}</div><div class="dish7"></div></section>`
 videoInit()
 one('.cinema video').poster='assets/lite/oven20.jpg'
 one('.dish7').innerHTML=photo7(0);all('[data-course]').forEach((a,i)=>a.onmouseenter=a.onfocus=()=>one('.dish7').innerHTML=photo7(i))
 }else if(key==='dam'){
 hero.innerHTML=`<section class="noren"><div class="ink7"><small>手打　　SOBA</small><h1>담소바</h1><p>메밀국수와 곁들임</p><button class="raise">주방 보기　↑</button></div><div class="kitchen7">${photo(8,brand)}<div class="panels">${[0,1,2,3].map(i=>'<button aria-label="주방 보기"><span>'+['담','소','바','麵'][i]+'</span></button>').join('')}</div></div>
 <div class="wood"><small>차림표　/　お品書き</small>${items.map((n,i)=>'<a href="#p'+i+'">'+n+'<b>'+money(prices[i])+'</b></a>').join('')}<p>${info}</p></div></section><div class="noodles">${photo(7,'면을 써는 손')}<div><small>하나　 /　 반죽</small><h2>메밀의 결을 따라</h2><p>${story}</p><a href="#list">한 그릇 고르기 →</a></div>${photo(0,'메밀 한 젓가락')}</div>`
 let action=()=>{let on=one('.noren').classList.toggle('up');one('.raise').textContent=on?'가리기　↓':'주방 보기　↑';one('.raise').setAttribute('aria-expanded',on)}
 all('.raise,.panels button').forEach(b=>b.onclick=action)
 }else if(key==='miel'){
 hero.innerHTML=`<section class="picnic"><div class="bakeTitle"><span>PARISIAN BAKERY　✳　09 — 17</span><h1>Miel Matin</h1><p>빵과 커피를 골라 나만의 아침을 차려 보세요.</p></div><div class="bakeGrid">
 <div class="scatter">${items.map((n,i)=>'<button draggable="true" data-bake="'+i+'">'+photo7(i)+'<span>'+n+'　＋</span></button>').join('')}</div>
 <section class="platter"><small>MY BREAKFAST　/　나의 식탁</small><div class="plate7"></div><div class="btotal"></div><button class="send7">내 식탁에 담기 →</button><button class="clear7">다시 고르기</button></section></div></section>`+editorial()
 let picks=[];function update(){one('.plate7').innerHTML=picks.length?picks.map((i,j)=>'<button aria-label="'+items[i]+' 빼기" data-remove="'+j+'">'+photo7(i)+'<b>×</b></button>').join(''):'<i>여기로 끌어 놓거나<br>메뉴를 눌러 주세요.</i>';one('.btotal').textContent=picks.length+'개　·　'+money(picks.reduce((sum,i)=>sum+prices[i],0));one('.send7').disabled=!picks.length;all('[data-remove]').forEach((b,j)=>b.onclick=()=>{picks.splice(j,1);update()});all('[data-bake]').forEach(b=>b.disabled=picks.length>=6)}
 let pick=i=>{if(picks.length<6&&items[i]){picks.push(i);update()}}
 all('[data-bake]').forEach((b,i)=>{b.onclick=()=>pick(i);b.ondragstart=e=>e.dataTransfer.setData('text/plain',String(i))})
 one('.platter').ondragover=e=>e.preventDefault();one('.platter').ondrop=e=>{e.preventDefault();pick(+e.dataTransfer.getData('text/plain'))}
 one('.clear7').onclick=()=>{picks=[];update()};one('.send7').onclick=()=>{picks.forEach(i=>bag.push({i,label:'아침 식탁',unit:prices[i],n:1}));save();location.hash='bag'};update()
 }else if(press){pressStudio7(hero)}
}


function pressStudio7(hero){
 hero.innerHTML=`<section class="studio7"><div class="rail7"><small>FORM　/　PRINT LAB</small><h1>인쇄 작업실</h1><p>만들고 싶은 인쇄물을 고르세요.</p>${items.map((n,i)=>'<button data-format="'+i+'">0'+(i+1)+'　'+n+'</button>').join('')}<button class="maker7">MakerBridge<br><b>포토카드 편집기 ↗</b></button></div>
 <div class="workspace7"><div class="ruler7"><b>앞면</b><span id="mm7"></span><button id="reset7">초기화 ↺</button></div><div class="paper7"><canvas id="card7" aria-label="인쇄물 시안. 글자나 로고를 끌어 이동하세요"></canvas></div><p>글자와 로고를 끌어 배치하세요. 점선은 안전 여백입니다.</p></div>
 <div class="tools7"><small>DESIGN　 /　01</small><label>큰 글자<input maxlength="28" id="top7"></label><label>작은 글자<input maxlength="54" id="sub7"></label><label>글꼴<select id="face7"><option>고딕</option><option>명조</option><option>기울임</option></select></label><label>크기<input type="range" min="4" max="30" id="font7"></label><label>종이색<input type="color" id="bg7"></label><label>잉크색<input type="color" id="fg7"></label><label class="file7">로고 추가<input id="file7" type="file" accept="image/png,image/jpeg,image/webp"></label><label>로고 크기<input type="range" id="logo7" min="5" max="54"></label><button id="png7">시안 PNG 저장 ↓</button><button id="add7"></button></div></section>
 `+list(true)
 const a=s=>hero.querySelector(s),f=Array.from(hero.querySelectorAll('[data-format]')),c=a('#card7'),g=c.getContext('2d'),mm=[[148,100],[90,50],[297,420]]
 let i,points,boxes,logo,sel,offset
 const value=n=>a('#'+n+'7').value
 function draw(proof=true){
 if(!c.isConnected)return
 const w=c.width,h=c.height;g.fillStyle=value('bg');g.fillRect(0,0,w,h);g.fillStyle=value('fg');boxes=[]
 points.forEach(([x,y],j)=>{
 x*=w;y*=h;let size=w*(j===0?+value('font'):j===1?4.1:+value('logo'))/100
 if(j===2&&logo){let height=size*logo.height/logo.width;if(height>h*.6){size*=h*.6/height;height=h*.6}g.drawImage(logo,x-size/2,y-height/2,size,height);boxes.push([x,y,size,height]);return}
 const face=a('#face7').selectedIndex
 g.font=(face===2?'italic ':'')+(j===1?'500 ':'800 ')+size+'px '+(j===2?'Arial':face?'Georgia, Batang,serif':'M,P,Arial')
 g.textBaseline='middle';g.textAlign='center'
 let txt=j===0?value('top'):j===1?value('sub'):'✳'
 let width=Math.min(g.measureText(txt).width,w*.91)
 g.fillText(txt,x,y,w*.91);boxes.push([x,y,width,size])
 })
 if(proof){g.save();g.strokeStyle=value('fg');g.globalAlpha=.44;g.setLineDash([12,11]);g.lineWidth=2;g.strokeRect(.045*w,.045*w,.91*w,h-.09*w);g.restore()}
 }
 function init(j){
 i=j;f.forEach((b,k)=>b.setAttribute('aria-pressed',j===k));let [w,h]=mm[i];a('#mm7').textContent=w+' × '+h+' mm';c.width=Math.round(w*300/25.4);c.height=Math.round(h*300/25.4);c.style.aspectRatio=w+'/'+h
 points=[[.5,.53],[.5,.78],[.8,.22]];logo=null
 for(let [id,v] of Object.entries({top:['HELLO','FORM / 03','EXHIBIT'][i],sub:['A NOTE FOR YOU','DESIGN STUDIO   /   SEOUL','EDITIONS   01 — 03'][i],bg:['#2045da','#fff5df','#ff581e'][i],fg:i?'#131419':'#ffffff',font:17,logo:14,file:''}))a('#'+id+'7').value=v
 a('#face7').selectedIndex=0
 a('#add7').textContent=money(prices[i])+'　시안 담기 →';draw()
 }
 f.forEach((b,j)=>b.onclick=()=>init(j));init(Number(sessionStorage.getItem("type9")??1));sessionStorage.removeItem("type9");document.fonts.ready.then(()=>draw())
 a('.tools7').oninput=()=>draw();a('#reset7').onclick=()=>init(i)
 a('#file7').onchange=e=>{let file=e.target.files[0];if(!file)return;let u=URL.createObjectURL(file),o=new Image();o.onload=()=>{logo=o;URL.revokeObjectURL(u);draw()};o.onerror=()=>{URL.revokeObjectURL(u);alert('이미지를 읽을 수 없습니다.')};o.src=u}
 function coords(e){let b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]}
 c.onpointerdown=e=>{let [x,y]=coords(e);sel=boxes.findLastIndex(([l,t,w,h])=>Math.abs(x-l)<w/2+24&&Math.abs(y-t)<h/2+24);if(sel<0)return;c.setPointerCapture(e.pointerId);offset=[x-boxes[sel][0],y-boxes[sel][1]]}
 c.onpointermove=e=>{if(!c.hasPointerCapture(e.pointerId)||!(sel>=0))return;let pos=coords(e);points[sel]=pos.map((v,j)=>{let max=j?c.height:c.width,half=boxes[sel][j+2]/2;return Math.max(half,Math.min(max-half,v-offset[j]))/max});draw()}
 a('#png7').onclick=()=>{draw(false);let d=document.createElement('a');d.download='FORM-'+mm[i].join('x')+'.png';d.href=c.toDataURL();d.click();draw()}
 a('#add7').onclick=()=>{draw(false);let thumb=document.createElement('canvas');thumb.width=280;thumb.height=Math.round(280*c.height/c.width);thumb.getContext('2d').drawImage(c,0,0,280,thumb.height);draw();bag.push({i,label:[value('top'),value('sub'),value('bg')].join(' / '),unit:prices[i],n:1,proof:thumb.toDataURL('image/jpeg',.9)});save();location.hash='bag'}
 a('.maker7').onclick=()=>location.assign('photocard.html#edit')
 if(location.hash==='#maker')location.replace('photocard.html#edit')
}

window.onhashchange=render;render()

function story8(i,spec){
 const at=(soda?0:press?6:3)+i
 const [name,lead,tip,check]=[
 ['껍질에서 시작하는 향','유자의 노란 껍질을 떠올리게 하는 첫 향. 얼음을 반쯤 채운 잔에 천천히 따르세요.','기름진 튀김을 곁들이고, 잔 가장자리에 유자 껍질을 얇게 얹어 보세요.','유자 한 가지 맛으로 구성됩니다.'],
 ['라임 한 조각의 산뜻함','가벼운 점심에 어울리는 라임. 탄산을 먼저 따른 뒤 민트 한 잎으로 마무리해 보세요.','민트를 손바닥으로 가볍게 쳐서 향을 내고 얼음 위에 얹으세요.','라임 단일 구성입니다. 민트와 생과일은 연출용입니다.'],
 ['포도 한 알까지 차갑게','보랏빛 포도와 투명한 얼음. 깊은 유리잔에 따르고 탄산이 올라오는 모습을 즐겨 보세요.','얼린 포도를 얼음 대신 넣으면 마지막 모금까지 물에 희석되지 않습니다.','포도 맛 단일 구성입니다. 과일과 잔은 포함되지 않습니다.'],
 ['빛이 맺히는 작은 구','귓불 위에 얹히는 8mm의 흑진주. 머리카락을 귀 뒤로 넘기면 둥근 윤곽이 또렷해집니다.','작은 스터드 한 쌍만 착용하거나 얇은 금빛 목걸이를 더해 보세요.','두 개가 한 쌍입니다. 주문 수량 1개는 한 쌍을 뜻합니다.'],
 ['목선을 따라 흐르는 빛','가느다란 체인 한가운데 진주 한 알. 목선이 드러나는 셔츠 위로 자연스럽게 떨어집니다.','줄자로 목둘레를 느슨하게 감싸고 진주가 놓일 위치를 먼저 가늠하세요.','기본 42cm에 3cm를 더 조절할 수 있습니다.'],
 ['곡선 끝에 머문 진주','한쪽 끝을 열어 둔 링입니다. 옆에서 보면 진주와 금빛 곡선 사이로 여백이 보입니다.','단독으로 착용하거나 반대편 손가락에 얇은 밴드를 더해 보세요.','12호를 기준으로 한 오픈형입니다. 무리하게 벌리거나 조이지 마세요.'],
 ['손끝으로 읽는 인사','종이를 누른 자리마다 작은 그림자가 생깁니다. 짧은 문장 옆에 여백을 넉넉히 남겨 보세요.','첫 줄에는 이름을, 다음 줄에는 날짜나 한 문장의 인사를 배치하세요.','가로 엽서 20장이 한 묶음입니다. 뒷면은 직접 쓰는 공간으로 남겨 두세요.'],
 ['이름이 먼저 보이도록','90 × 50mm 안에 무엇을 남길까요? 이름을 크게 놓고 연락처는 한 줄로 정리해 보세요.','시안을 실제 크기로 출력해 작은 글씨가 읽히는지 확인하세요.','같은 시안 100장 단위입니다. 옆면 채색과 금박 이미지는 연출 예시입니다.'],
 ['벽 한 면의 리듬','책상 앞이나 좁은 복도에 어울리는 A3 세로 포스터. 큰 도형 하나와 짧은 글자로 시선을 모읍니다.','벽에 A4 용지 두 장을 가로 방향으로 눕혀 위아래로 붙여 실제 면적을 가늠해 보세요.','세로형 포스터 2장 구성입니다. 연출 사진 속 액자는 포함되지 않습니다.']
 ][at]
 const unit=soda?'6캔 1.98 L / 12캔 3.96 L':press?['20장','100장','2장'][i]:'기본 포장 / 선물 상자 +3,000원'
 return '<section class="long8 '+key+i+'"><div class="feature8"><div><small>'+brand+'　/　0'+(i+1)+'</small><h2>'+name+'</h2><p>'+lead+'</p></div><div class="scene8" role="img" aria-label="'+name+'" style="background-position:'+at%3*50+'% '+Math.floor(at/3)*50+'%"></div></div><div class="spec8"><div>규격<b>'+spec+'</b></div><div>구성<b>'+unit+'</b></div><div>기본 판매가<b>'+money(prices[i])+'</b></div></div><div class="tips8"><small>HOW TO　/　01</small><h2>'+(soda?'더 맛있게 즐기는 법':press?'시안을 만들기 전에':'어울리는 연출')+'</h2><p>'+tip+'</p><hr><small>CHECK　/　02</small><h3>주문 전에 확인하세요</h3><p>'+check+'</p><a href="#p'+i+'" onclick="window.scrollTo({top:0,behavior:\'smooth\'});return false">구성 고르기 ↑</a></div></section>'
}
function text8(i,j){
 return (soda?[
 ['유자의 노란 껍질에서 가져온 색을 캔에 입혔습니다.','거품이 넘치지 않도록 잔의 벽을 따라 부어 주세요.','한 캔은 330mL입니다. 여섯 캔부터 담을 수 있어요.'],
 ['라임을 반으로 자른 단면에서 밝은 초록을 골랐습니다.','투명한 잔에 얼음과 얇게 썬 라임 한 조각을 넣어 보세요.','한 상자에 6캔, 두 상자에 12캔입니다.'],
 ['포도 껍질의 보랏빛을 캔에 담았습니다.','얼린 포도 두세 알을 먼저 넣고 잔을 기울여 따르세요.','12캔 구성을 고르면 총 3.96L입니다.']
 ]:press?[
 ['빛을 비스듬히 비추면 눌린 자국의 깊이가 드러납니다.','가로 148mm, 세로 100mm입니다. 봉투의 안쪽 폭을 먼저 확인하세요.','같은 디자인의 엽서 20장이 한 묶음입니다.'],
 ['가장 작은 글자와 가는 선을 먼저 확대해 보세요.','지갑에 넣고 꺼내기 좋은 가로 90mm, 세로 50mm입니다.','한 사람의 이름으로 100장을 만듭니다. 연락처의 숫자를 다시 확인하세요.'],
 ['색 면과 종이의 경계가 선명하게 보이는지 확인하세요.','세로 420mm입니다. 액자 안쪽 치수를 기준으로 비교하세요.','같은 디자인 두 장입니다. 액자는 포함되지 않습니다.']
 ]:[
 ['진주가 고정된 뒷면과 핀의 방향을 살펴보세요.','지름 8mm가 귓불에서 차지하는 비율을 확인하세요.','좌우 한 쌍을 함께 포장합니다. 선물 상자는 옵션에서 선택하세요.'],
 ['체인과 펜던트가 연결되는 고리를 확인하세요.','길이를 42cm부터 45cm 사이로 조절해 목선에 맞추세요.','체인을 잠근 상태로 따로 보관하면 엉킴을 줄일 수 있습니다.'],
 ['열린 끝과 진주가 만나는 부분을 옆에서 살펴보세요.','착용할 손가락의 둘레를 재고 평소 쓰는 반지와 비교하세요.','진주 표면이 긁히지 않게 다른 반지와 분리해 보관하세요.']
 ])[i][j]
}

function individual9(i){
 const box=q('.detail'),frm=box.querySelector('form'),photoBox=box.firstElementChild
 box.classList.add('variant9')
 const nav9='<nav class="sw9">'+items.map((x,k)=>'<a href="#p'+k+'" '+(i===k?'aria-current="page"':'')+'>'+x+'</a>').join('')+'</nav>'
 const append=(x,html)=>x.insertAdjacentHTML('beforeend',html)
 const before=(x,html)=>x.insertAdjacentHTML('beforebegin',html)
 const after=(x,html)=>x.insertAdjacentHTML('afterend',html)
 const slide=(x,html)=>x.insertAdjacentHTML('afterbegin',html)
 if(soda){
 box.style.setProperty('--juice',['#ff922f','#a8db2c','#a98bff'][i])
 before(box,'<div class="taste9">'+nav9+'</div>')
 slide(photoBox,'<div class="flavor9">'+['YUZU','LIME','GRAPE'][i]+'</div>')
 append(frm,'<div class="count9"></div>')
 let on=()=>{let n=(q('#option').selectedIndex?12:6)*Number(q('#qty').value);q('.count9').textContent=q('#qty').validity.valid?'총 '+n+'캔　·　'+(n*330/1000).toFixed(2)+' L':''}
 frm.addEventListener('input',on);on();q('#second').click()
 }else if(press){
 before(box,'<div class="pressNav9">인쇄 시안 만들기'+nav9+'</div>')
 q('#second').click()
 append(frm,'<a class="studioLink9" href="#home">로고 추가와 자유 배치는 인쇄 작업실에서 ↗</a>')
 q('.studioLink9').onclick=()=>sessionStorage.setItem('type9',i)
 }else if(key==='pearl'){
 before(box,'<div class="noir9"><video src="'+mediaPath13+'lustre.mp4" poster="assets/lite/lustre.jpg"  playsinline muted loop data-controls '+(matchMedia('(prefers-reduced-motion:reduce)').matches?'':'autoplay')+'></video><div><small>ORELLE　 /　0'+(i+1)+'</small><h1>'+['Noir','Lune','Or'][i]+'</h1><p>'+items[i]+'</p><button>착용 모습과 가격 ↓</button></div></div>')
 if(i!==2)q('.noir9 video').outerHTML=photo(i+1,items[i])
 q('.noir9 button').onclick=()=>box.scrollIntoView({behavior:'smooth'})
 box.insertBefore(frm,photoBox);q('#second').click()
 }else if(key==='forno'){
 before(box,'<div class="carta9"><small>FORNO SERA　 /　LA CARTA</small><h1>'+items[i]+'</h1>'+nav9+'</div>')
 const story=q('.feature.story');story.innerHTML='<video src="'+mediaPath13+(compact13?'oven10':'oven20')+'.mp4" poster="assets/lite/oven20.jpg"  data-controls playsinline loop muted preload="none"></video><div class="copy"><h2>화덕에 굽는 피자</h2><p>'+story.querySelector('p').textContent+'</p></div>'
 }else if(key==='dam'){
 slide(box,'<div class="sign9">'+items[i]+'</div>');after(box,nav9)
 q('.feature.story').classList.add('serve9')
 }else if(key==='miel'){
 before(box,'<div class="matin9">Le petit déjeuner <i>n° '+(i+1)+'</i></div>')
 append(frm,'<a class="studioLink9" href="#home">다른 빵과 커피도 함께 골라 보기 →</a>')
 slide(photoBox,'<b class="tag9">'+(i<3?'BAKED':'MATIN')+'<br>0'+(i+1)+'</b>')
 }
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('enter9');obs.unobserve(e.target)}}))
 main.querySelectorAll('.photos figure,.feature8,.story,.spec8').forEach(x=>obs.observe(x))
 const prev=dispose7;dispose7=()=>{obs.disconnect();prev()}
}

function stories11(){
 const area=main,find=s=>area.querySelector(s),all=s=>[...area.querySelectorAll(s)]
 const still=i=>photo(i+1,items[i])
 const fill=(node,html)=>node.insertAdjacentHTML('afterbegin',html)
 const buttonList=(fn,n=items.length)=>items.slice(0,n).map((x,i)=>'<button data-slide="'+i+'">'+fn(x,i)+'</button>').join('')
 function pick(parent,n,show,index=0){
  const root=find(parent)
  function select(k){
   index=(k+n)%n
   root.querySelectorAll('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',index===i))
   show(index)
  }
  root.querySelectorAll('[data-slide]').forEach((b,i)=>b.onclick=()=>select(i))
  root.querySelectorAll('[data-move]').forEach(b=>b.onclick=()=>select(index+Number(b.dataset.move)))
  root.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)&&e.target.tagName!=='CANVAS'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1))}}
  select(index)
 }
 const arrows='<button aria-label="이전" data-move="-1">←</button><button aria-label="다음" data-move="1">→</button>'
 if(soda){
  fill(area,'<section class="pop11"><div class="popTop"><span>FRUIT SODA　 /　 330 mL</span><button id="game11">▶　30초 게임</button></div><div class="taste11"><div class="type28"><span>POP IT OPEN.</span><h1></h1></div><div class="skew11"></div></div><div class="popBase"><div>'+buttonList((n,i)=>['유자','라임','포도'][i])+'</div><div><b></b><p></p></div><a></a></div></section>')
  const root=find('.pop11')
  find('.skew11').append(spin);spin.hidden=false
  let chosen=0
  function ready(){if(!root.isConnected)return;if(window.flavor)window.flavor(chosen);else find('.skew11').innerHTML=still(chosen)}
  if(!script){script=document.createElement('script');script.src=compact13?'touchspin13.js':'soda.js';script.onload=ready;script.onerror=ready;document.body.append(script)}else if(!window.flavor)ready()
  pick('.pop11',3,i=>{
   root.dataset.flavour=i;chosen=i;root.style.setProperty('--p',['#ffac32','#b5ee4a','#c2b3ff'][i])
   find('.taste11 h1').textContent=['YUZU','LIME','GRAPE'][i]
   find('.popBase b').textContent=items[i]
   find('.popBase p').textContent=['쌉싸름한 유자 껍질과 톡 쏘는 탄산.','갓 자른 라임처럼 산뜻한 첫 모금.','얼음 대신 얼린 포도 몇 알을 띄워 보세요.'][i]
   find('.popBase a').href='#p'+i;find('.popBase a').textContent='6캔 보기　'+money(prices[i])+'　↗'
   if(window.flavor)window.flavor(i)
   else if(find('.skew11 .pic'))ready()
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)find('.skew11').animate([{transform:'rotate(-21deg) translateY(-6%)'},{transform:'rotate(16deg)'}],{duration:680,easing:'cubic-bezier(.2,.8,.2,1)'})
  })
  find('#game11').onclick=()=>{const game=find('.fly7');game.loadGame13();game.scrollIntoView({behavior:'smooth'})}
 }else if(key==='pearl'){
  const cinema=find('.showcase'),salon=find('.salon')
  salon.classList.add('exhibit11')
  salon.replaceChildren()
  fill(salon,'<div class="jcopy"><small>ORELLE　 /　 BLACK PEARL</small><h1></h1><div class="jnav">'+buttonList((n,i)=>['귀걸이','목걸이','반지'][i])+'</div><p></p><a></a></div><div class="jart"><div class="still11"></div><div class="film11"></div><div class="jid">'+arrows+'</div></div>')
  find('.film11').append(cinema)
  pick('.exhibit11',3,i=>{
   find('.jcopy h1').textContent=['Noir','Lune','Or'][i]
   find('.jcopy p').textContent=['귓불에 나란히 맺히는 작은 흑진주 한 쌍.','가느다란 체인 끝에 흑진주 한 알을 달았습니다.','손가락을 감싸는 열린 링 끝에 흑진주가 놓입니다.'][i]
   const a=find('.jcopy a');a.href='#p'+i;a.textContent=items[i]+'　'+money(prices[i])+'　↗'
   const stillBox=find('.still11'),v=cinema.querySelector('video')
   stillBox.innerHTML=i===2?'':still(i);cinema.hidden=i!==2;stillBox.hidden=i===2
   if(i!==2)v.pause();else if(!navigator.connection?.saveData&&!matchMedia('(prefers-reduced-motion: reduce)').matches)v.play().catch(()=>{})
  },2)
 }else if(press){
  fill(find('.workspace7'),'<div class="swatches11" aria-label="인쇄 스타일"><b>디자인 선택</b>'+['Modern','Edition','Mono'].map((a,i)=>'<button data-look="'+i+'">'+a+'</button>').join('')+'</div>')
  all('[data-look]').forEach((b,i)=>b.onclick=()=>{
    const [bg,fg,face,size]=[['#1739e6','#ffffff',0,16],['#ff552a','#24170e',2,18],['#f3efe4','#111111',1,15]][i]
    find('#bg7').value=bg;find('#fg7').value=fg;find('#face7').selectedIndex=face;find('#font7').value=size
    all('[data-look]').forEach(x=>x.setAttribute('aria-pressed',x===b))
    find('#font7').dispatchEvent(new Event('input',{bubbles:true}))
  })
  all('[data-format],#reset7').forEach(b=>b.addEventListener('click',()=>all('[data-look]').forEach(x=>x.removeAttribute('aria-pressed'))))
  find('[data-look]').click()
 }else if(key==='forno'){
  const root=find('.cinema')
  root.classList.add('oven11')
  find('.cinTitle').innerHTML='<small>CUCINA A LEGNA　 /　 SEOUL</small><h1>Forno<br><i>Sera</i></h1><p>장작불에 구운 피자와 생면 파스타</p><a href="#list">저녁 메뉴 보기　↗</a>'
  root.insertAdjacentHTML('beforeend','<div class="dinner11"><span>오늘 저녁엔</span>'+buttonList(x=>x,3)+'<a></a></div><div class="plate11"></div>')
  pick('.oven11',3,i=>{const a=find('.dinner11 a');a.href='#p'+i;a.textContent=money(prices[i])+'　↗';find('.plate11').innerHTML=still(i)})
  find('.cinTitle p').textContent='화덕에서 집으로, 마지막 한 번은 우리 집 오븐에서.'
  find('.cinTitle a').textContent='냉동 피자 주문하기　↗';find('.cinTitle a').href='#p0'
  root.insertAdjacentHTML('afterend',heritage20())
 }else if(key==='dam'){
  fill(area,'<section class="soba11"><div class="silk11"><small>메밀국수와 곁들임</small><h2>오늘의 추천</h2><div>'+buttonList((x,i)=>['판메밀','새우튀김','오리 온소바'][i],3)+'</div></div><div class="bowl11"></div><div class="menu11"><small></small><h2></h2><p></p><a></a></div></section>')
  pick('.soba11',3,i=>{
   find('.bowl11').innerHTML=still(i);find('.menu11 small').textContent='0'+(i+1)+'　/　메밀 차림'
   find('.menu11 h2').textContent=items[i];find('.menu11 p').textContent=notes[i]
   const a=find('.menu11 a');a.textContent=money(prices[i])+'　자세히 보기 →';a.href='#p'+i
  })
  find('.noren').after(find('.soba11'))
 }else if(key==='miel'){
  fill(area,'<section class="morning11"><div class="bread11"></div><div class="cream11"><small>BOULANGERIE　 /　 CAFÉ</small><h1>Miel<br>Matin</h1><p></p><a></a><div class="choice11">'+buttonList(x=>x,3)+'</div><button id="platter11">빵과 커피 함께 고르기　↓</button></div></section>')
  pick('.morning11',3,i=>{
   find('.bread11').innerHTML=still(i);find('.cream11 p').textContent=notes[i];find('.cream11 a').textContent=items[i]+'　'+money(prices[i])+'　↗';find('.cream11 a').href='#p'+i
  })
  find('#platter11').onclick=()=>find('.picnic').scrollIntoView({behavior:'smooth'})
  find('.bakeTitle h1').textContent='Breakfast'
  find('.bakeTitle p').textContent='메뉴를 누르면 접시에 담깁니다. 빼려면 접시에서 한 번 더 눌러 주세요.'
 }
}
function detail11(i){
 const f=main.querySelector('.detail form')
 if(!f)return
 if(food){
  const j=key==='miel'?(i===5?0:5):i<3?(key==='forno'?4:3):0
  f.insertAdjacentHTML('afterend','<a class="pair11" href="#p'+j+'">'+photo(j+1,items[j])+'<span>함께 먹기 좋은 메뉴<b>'+items[j]+'　↗</b></span><strong>'+money(prices[j])+'</strong></a>')
 }else{
  const update=()=>{
   let option=q('#option').selectedIndex,amt=Number(q('#qty').value)
   q('.extra11').textContent=q('#qty').validity.valid?(soda?'한 캔당 '+money(Math.round(prices[i]/6)):press?'총 '+(amt*[20,100,2][i])+'장　·　'+['엽서','명함','포스터'][i]+' 인쇄':option?'선물 상자 포함　·　포장비 '+money(3000*amt):'기본 포장　·　추가 비용 없음'):''
  }
  f.insertAdjacentHTML('beforeend','<p class="extra11"></p>')
  f.addEventListener('input',update);update()
 }
}
