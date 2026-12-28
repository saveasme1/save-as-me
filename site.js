const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],arrow='<svg class="ne"><use href="#arr"/></svg>';
const services=['제품 기획과 브랜드 디자인','제품 촬영과 상세페이지','자사몰 제작','주문·물류 자동화','온라인 판매 준비','판매 비용 점검'].map(n=>[n])
const data={5:['무료 폰트 라이브러리','개발','서체 검색 · 웹서비스','fonts.jpg','글꼴을 설치하기 전에 문구를 비교하려면?','Google Fonts 목록과 자체 관리 서체를 한 화면에서 탐색하도록 만들었습니다. 글꼴 종류별로 필터를 적용하고 같은 문구를 여러 서체로 비교할 수 있습니다.',2,[['fonts.jpg','검색과 분류, 문구 미리보기를 한 화면에서 제공하는 실제 서비스 화면']]]}
const img=(src,alt)=>'<img loading="lazy" src="assets/'+src+'" alt="'+alt+'">';
const nav=q('nav'),menu=q('#menu'),modal=q('dialog');
function navState(v){nav.classList.toggle('open',v);menu.setAttribute('aria-expanded',v);menu.setAttribute('aria-label',v?'메뉴 닫기':'메뉴 열기')}
menu.onclick=()=>navState(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')navState(false)});
const btn=(text,attr)=>'<button '+attr+' aria-pressed="false">'+text+'</button>';

function openCase(i){let route=({0:'maker',1:'kkachi',9:'asflower'})[i];if(route){location.href=route+'.html';return}
 const [name,cat,sub,src,question,body,topic,photos]=data[i];
 q('#content').innerHTML='<small>'+sub+'</small><h2 id="caseTitle">'+name+'</h2><h3>'+question+'</h3><p>'+body+'</p>'+extra8(i)+photos.map(([src,desc])=>'<figure>'+(src.endsWith('.mp4')?'<video controls playsinline muted preload="none" aria-label="'+desc+'" poster="assets/'+src.replace('.mp4','.jpg')+'" src="assets/'+src+'"></video>':'<button class="zoomTap" aria-label="'+desc+' 확대">'+img(src,desc)+'</button>')+'<figcaption>'+desc+'</figcaption></figure>').join('')+'<a class="pill" href="#contact" data-topic="'+services[topic][0]+'">비슷한 작업 문의하기 '+arrow+'</a>';
 modal.showModal();modal.scrollTop=0;
}
q('#close').onclick=()=>modal.close();
modal.onclick=e=>{
 const r=modal.getBoundingClientRect();
 if(e.target===modal&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))modal.close()
};
const zoom=document.createElement('dialog');
zoom.className='zoom';zoom.setAttribute('aria-label','이미지 확대');
document.body.append(zoom);
zoom.onclick=e=>{if(e.target.tagName!=='IMG')zoom.close()};
zoom.onclose=()=>zoom.replaceChildren();
q('#content').addEventListener('click',e=>{
 const target=e.target.closest('.zoomTap');
 if(!target)return;
 zoom.innerHTML='<button>닫기　×</button>';
 zoom.append(target.querySelector('img').cloneNode(true));zoom.showModal();zoom.scrollTo(0,0)
});
modal.onclose=()=>q('#content').replaceChildren();
modal.addEventListener('play',e=>all('video').forEach(v=>{if(v!==e.target)v.pause()}),true);
q('#topics').innerHTML=services.map(([n])=>btn(n,'data-pick="'+n+'"')).join('');
let leadPath=null;
function compose(){
 if(window.AS23?.refreshBrief)return AS23.refreshBrief();
 const ix=all('[data-pick][aria-pressed="true"]').map(b=>b.dataset.pick).join(', ')||'프로젝트';
 const subject=leadPath?leadPath.label:ix;
 const greeting=leadPath?'안녕하세요. '+leadPath.label+' 상담을 요청합니다.\n\n현재 고민\n'+leadPath.ask+'\n\n상담 분야\n'+ix:'안녕하세요. '+ix+' 관련해 문의드립니다.';
 q('#mail').href='mailto:saveasme1@gmail.com?subject='+encodeURIComponent('[상담 문의] '+subject)+'&body='+encodeURIComponent(greeting+'\n\n업체명과 담당자 연락처\n\n상품 소개 또는 쇼핑몰 주소\n\n필요한 작업\n\n희망 일정\n');

}
compose();
document.addEventListener('click',e=>{
 const el=e.target.closest('a,button');
 if(!menu.contains(e.target))navState(false);
 if(!el)return;
 let d=el.dataset;
 
 if('case'in d)openCase(+d.case);
 
 if(d.pick){el.setAttribute('aria-pressed',el.getAttribute('aria-pressed')!=='true');compose()}
 if(d.topic){
 leadPath=null;if(q('#selectedPath'))q('#selectedPath').hidden=true;
 e.preventDefault();if(modal.open)modal.close();
 all('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pick===d.topic));compose();
 location.hash='contact';q('#contact').scrollIntoView();
 }
});
q('#copyMail').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText('saveasme1@gmail.com');b.textContent='복사 완료'}catch{const r=document.createRange();r.selectNodeContents(b.parentElement.firstChild);getSelection().removeAllRanges();getSelection().addRange(r);b.textContent='선택됨 · 직접 복사'}setTimeout(()=>b.textContent='주소 복사',2800)};
if(q('#steps')){
 const stages=[
 ['상품 등록','판매처별 등록 초안 만들기','상품명과 사진, 가격, 옵션을 한 번 입력하면 AI가 판매처별 등록 초안을 만듭니다. 가격과 필수 표기 사항은 담당자가 확인한 뒤 등록하는 방식입니다.','상품 옵션 구성 예시','lite/pod-quantity.webp'],
 ['진열과 홍보 예약','기획전 시작 시간에 맞춰 상품 바꾸기','주간 일정에 맞춰 메인 상품을 바꾸고 기획전을 열거나 콘텐츠를 예약 게시합니다. 재고가 부족한 상품은 자동 진열에서 제외하도록 설계합니다.','오전 10시 · 기획전 예약 예시','lite/17668838.webp'],
 ['자동 발주','재고가 부족해지기 전에','하루에 10개씩 팔리고 입고까지 7일이 걸린다면 70개가 필요합니다. 여유분 20개를 더해 재고가 90개 남았을 때 발주를 제안합니다. 주문할 수량은 담당자가 확인합니다.','발주 시점 계산 예시','reorder10.svg']
 ];
 q('#steps').innerHTML=stages.map(([name],i)=>btn('<small>0'+(i+1)+'</small>'+name+arrow,'data-step="'+i+'"')).join('')
 function step(i){
 const [name,title,body,desc,src]=stages[i];
 all('[data-step]').forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
 q('#stage').innerHTML='<div>'+img(src,name)+'</div><div><small>'+desc+'</small><h3>'+title+'</h3><p>'+body+'</p><button id="advance">'+(i===stages.length-1?'처음으로':'다음 단계')+arrow+'</button></div>'
 q('#advance').onclick=()=>step((i+1)%stages.length)
 }
 all('[data-step]').forEach((b,i)=>b.onclick=()=>step(i));step(0)
}
if(q('#pathButtons')){
 const paths=[
 {label:'온라인 판매 준비',short:'판매할 상품과 포장 정하기',ask:'매장과 납품 위주인데, 온라인 판매는 어디서부터 시작할까요?',title:'첫 판매에 적합한 상품을 고릅니다.',desc:'택배로 보내기 좋은 상품을 골라 한 번에 살 수량과 배송비를 정합니다. 포장을 디자인하고 주문 페이지를 만듭니다.',result:'판매처 선정안 · 포장 시안 · 첫 상품 상세페이지',topics:[4,1],visual:'scene.webp',alt:'까치산 김치찌개 파우치와 조리 예시',example:1,link:'까치산 온라인 전환 사례'},
 {label:'판매 비용 점검',short:'원가와 수수료, 배송비 계산',ask:'주문은 들어오는데, 한 건을 팔면 얼마나 남을까요?',title:'판매처와 상품 구성에 따라 얼마가 남는지 계산합니다.',desc:'원가와 수수료, 포장·배송비, 광고비를 반영해 상품별로 얼마가 남는지 비교합니다. 고객이 우리 제품을 선택할 이유가 잘 보이도록 포장과 상세페이지를 다듬고, 주문서에 같은 내용을 거듭 입력하는 작업부터 자동화합니다.',result:'상품별 비용 내역 · 브랜드 개선안 · 주문 정리 양식',topics:[5,3],visual:'37663437.jpg',alt:'상품 포장과 라벨 디자인 사례',example:3,link:'주문당 비용 계산하기'},
 {label:'자사몰·재구매',short:'첫 구매부터 재주문까지',ask:'첫 구매 고객이 우리 쇼핑몰을 다시 찾게 하려면 어떻게 해야 할까요?',title:'다시 찾아와 주문하기 쉬운 자사몰을 만듭니다.',desc:'고객이 어떤 경로로 방문하고 어디에서 구매를 멈추는지 살펴봅니다. 상품 비교와 옵션 선택을 쉽게 만들고, 자주 사는 상품을 다시 주문할 때 거치는 단계를 줄입니다.',result:'자사몰 화면 설계 · 구매 과정 개선 · 재구매 지표 점검',topics:[2],visual:'nine/asready.jpg',alt:'자사몰 맞춤형 상품 옵션 설정 화면',example:0,link:'주문제작 편집기 사례'},
 {label:'주문·물류 자동화',short:'주문 수집과 송장 등록',ask:'여러 쇼핑몰의 주문을 한 번에 처리할 수 있을까요?',title:'여러 판매처의 주문을 한 번에 정리합니다.',desc:'같은 상품이 쇼핑몰마다 다른 이름으로 팔려도 창고에서는 한 품목으로 집계합니다. 배송이 시작되면 송장번호를 각 쇼핑몰에 돌려보냅니다.',result:'상품 코드 연결표 · 출고 절차 설계 · 물류 연동 범위',topics:[3],visual:'warehouse8.jpg',alt:'출고 예시',link:'물류센터 연동 보기'}
 ];
 const letters='ABCD',holder=q('#pathButtons'),panel=q('#pathDetail'),chip=q('#selectedPath');
 holder.innerHTML=paths.map((p,i)=>btn('<b>'+letters[i]+'</b><span>'+p.label+'<small>'+p.short+'</small></span>','data-path="'+i+'" aria-controls="pathDetail"')).join('');
 function show(i){
 const p=paths[i];
 all('[data-path]').forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
 const example=p.example===3?'<a href="tools.html#margin">주문당 비용 계산하기 ↗</a>':p.example==null?'<a href="system.html#logistics">'+p.link+arrow+'</a>':'<button data-case="'+p.example+'">'+p.link+arrow+'</button>';
 panel.innerHTML='<div class="pathPic path'+i+'">'+path8(i)+'</div><div class="pathText"><small>'+p.ask+'</small><h3>'+p.title+'</h3><p>'+p.desc+'</p><div class="deliver"><b>작업 예시</b> '+p.result+'</div><div class="pathActions"><button id="consult" class="pill">이 내용으로 상담하기 '+arrow+'</button>'+example+'<a class="depth" href="stage-'+letters[i].toLowerCase()+'.html">작업 범위와 일정 →</a></div></div>';
 q('#consult').onclick=()=>{
 leadPath=p;chip.hidden=false;chip.textContent='상담 주제　'+p.label+'　×';
 all('[data-pick]').forEach((b,n)=>b.setAttribute('aria-pressed',p.topics.includes(n)));
 compose();location.hash='contact';chip.focus({preventScroll:true});q('#contact').scrollIntoView()
 };
 }
 chip.onclick=()=>{leadPath=null;chip.hidden=true;all('[data-pick]').forEach(b=>b.setAttribute('aria-pressed',false));compose();q('#topics button').focus({preventScroll:true})};
 function fromLink(){
 const key=new URLSearchParams(location.search).get('stage');
 show(key&&/^[ABCD]$/.test(key)?letters.indexOf(key):0)
 }
 all('[data-path]').forEach((b,i)=>b.onclick=()=>show(i));fromLink()
}

function cell8(n){return '<span class="cell8" aria-hidden="true" style="background-position:'+n%3*50+'% '+Math.floor(n/3)*50+'%"></span>'}
function path8(i){if(i===0)return '<img class="shot8" src="assets/pouch.webp" alt="까치산 공통 파우치">';return '<img class="shot8" src="assets/lite/'+['','37663437','6633607','warehouse8'][i]+'.webp" alt="'+['','브랜드 색상 검토','온라인 구매 과정','물류센터 재고 선반'][i]+'">'}
function extra8(){return ''}
if(q('.phaseGrid')){
 let i='abcd'.indexOf(location.pathname.split('stage-')[1][0]),frame=q('.phaseGrid img')
 const scenes=[
 [['pouch','김치찌개 공통 포장'],['lite/5','까치산 매장'],['portfolio/stew','판매용 김치찌개']],
 [['day/works','포장 제작 비용'],['day/day','문구 상품 구성'],['lite/soda','대표 상품 이미지']],
 [['lite/asbuild','꽃 선택과 주문'],['lite/pod-design','주문 제작 편집기'],['lite/pod-phone','휴대폰 주문 화면']],
 [['lite/warehouse8','물류센터'],['lite/pod-orders','주문 목록'],['lite/pod-admin','관리 화면']]
 ]
 frame.outerHTML='<div class="window8"><img class="shot8" alt=""></div>'
 let notes=[['판매 단위를 정하고 한 상자에 담을 수량을 적어 보세요.','포장한 제품을 흔들어 보고 빈틈과 누수를 확인하세요.','휴대폰에서 주문한 뒤 옵션과 배송비가 맞는지 대조하세요.'],['최근 정산서에서 품목별 수수료를 찾아 원가와 합산하세요.','묶음별 배송비를 반영한 뒤에도 이익이 남는 할인 폭을 정하세요.','대표 이미지에서 실제 구매 수량과 내용물이 명확한지 확인하세요.'],['재구매가 많은 상품과 문의가 반복되는 옵션을 모으세요.','상품 선택부터 결제까지 휴대폰으로 따라가 보세요.','기존 고객이 지난 주문과 같은 옵션을 찾을 수 있는지 확인하세요.'],['채널마다 다른 옵션 이름을 창고의 한 품목 코드에 연결하세요.','묶음 수량을 낱개로 바꾼 뒤 실제 재고와 비교하세요.','취소·품절·주소 오류가 있는 주문은 자동 출고에서 제외하세요.']][i]
 let ol=q('.phaseGrid ol');ol.insertAdjacentHTML('afterend','<p class="check8" aria-live="polite"></p>')
 all('.phaseGrid li').forEach((li,j)=>{li.innerHTML='<button>'+li.textContent+'</button>';li.firstChild.onclick=()=>{all('.phaseGrid li button').forEach((b,k)=>b.setAttribute('aria-pressed',j===k));q('.check8').textContent=notes[j];const [file,alt]=scenes[i][j],asset=q('.window8 img');asset.src='assets/'+file+'.webp';asset.alt=alt}});q('.phaseGrid li button').click()
}
const observer8=new IntersectionObserver(rows=>rows.forEach(({target:v,isIntersecting:on})=>{if(on&&!navigator.connection?.saveData&&!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play().catch(()=>{});else v.pause()}))
all('.photo video,.featureFilm8 video,.caseGrid9 video').forEach(v=>observer8.observe(v))
all('#cases button,.window8,.brandEntry,.stack8').forEach(x=>{if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){x.onpointermove=e=>{let r=x.getBoundingClientRect();x.style.transform='perspective(850px) rotateY('+((e.clientX-r.left)/r.width-.5)*10+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*9+'deg)'};x.onpointerleave=()=>x.style.transform=''}})