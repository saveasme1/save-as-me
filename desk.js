const goods=[
['데일리 노트 · 코발트',9800,1,'A5 · 무지 96쪽','파란 표지를 여는 순간','날짜도 줄도 없는 종이에 글과 그림을 함께 담아 보세요. 책등에는 얇은 띠를 둘러 가방 속에서 자주 닿는 모서리를 감쌌습니다.',1],
['트리오 펜 세트',6200,2,'0.5 mm · 3자루','세 가지 색으로 나누는 오늘','기록은 파랑, 마감은 다홍, 아이디어는 레몬. 자주 쓰는 펜을 한 벌로 묶었습니다. 투명한 클립을 노트에 끼워 들고 다니세요.',6],
['포켓 트레이 · 포레스트',13800,3,'200 × 130 mm · 2칸','서랍을 열지 않아도','긴 칸에는 자주 쓰는 펜과 자를 나란히, 넓은 칸에는 열쇠와 지갑을 두세요. 손끝에 닿는 모서리는 둥글게 다듬었습니다.',5],
['도트 인덱스',2400,1,'5색 · 30개입','동그라미 하나만큼의 표시','목차와 노트 가장자리에 같은 색을 붙여 보세요. 페이지를 넘기지 않아도 원하는 부분을 바로 찾을 수 있습니다.',8],
['투데이 메모 패드',4800,1,'90 × 100 mm · 120매','오늘은 여섯 줄이면 충분해요','출근하면 오늘 끝낼 일 여섯 가지를 적어 보세요. 한 장씩 뜯다 보면 종이 색이 달라집니다.',2],
['스틸 자',5500,2,'16 cm · 스테인리스','반듯한 선 하나','가는 눈금으로 길이를 재고 모서리를 따라 선을 그어 보세요. 끝의 구멍에 끈을 달아 벽에 걸어 둘 수도 있어요.',7],
['링 노트 · 레몬',11500,1,'A5 · 모눈 100쪽','작은 책상에 펼치는 큰 생각','표지를 뒤로 접어 한 쪽만 펼칠 수 있습니다. 옅은 모눈을 따라 주간 계획표나 도형을 그리기 좋습니다.',3],
['포켓 트레이 · 코랄',13800,3,'200 × 130 mm · 2칸','작은 물건을 위한 밝은 자리','작은 클립과 이어폰이 눈에 띄도록 밝은 코랄을 골랐습니다. 칸막이가 필기구가 굴러가는 걸 잡아줍니다.',1],
['데일리 노트 · 미드나이트',9800,1,'A5 · 줄지 96쪽','잠들기 전 한 페이지','차분한 남색 표지 안에 얇은 가로줄을 넣었습니다. 침대 곁에 한 권 두고 하루를 마무리하는 글을 써 보세요.',4]]
const cats=['전체','노트·종이','필기구','수납'],won=n=>n.toLocaleString('ko-KR')+'원',q=s=>document.querySelector(s),main=q('main')
let bag={},cat=0,order=0,term=''
try{const data=JSON.parse(localStorage.desk20);goods.forEach((g,i)=>{if(Number.isInteger(data[i])&&data[i]>0&&data[i]<=99)bag[i]=data[i]})}catch{}
function save(){q('#cart').textContent='장바구니 ('+Object.values(bag).reduce((n,x)=>n+x,0)+')';try{localStorage.desk20=JSON.stringify(bag)}catch{}}
const image=i=>`<img src="assets/day/d${i}.webp" alt="${goods[i][0]}" width="740" height="740" style="height:auto">`
function cards(ids){return ids.map(i=>`<a href="#p${i}"><figure>${image(i)}</figure><small>${goods[i][3]}</small><b>${goods[i][0]}</b><span>${won(goods[i][1])}</span></a>`).join('')||'<p>검색 결과가 없습니다.</p>'}
function catalog(home){
 main.innerHTML=(home?`<section class="hero view"><div><b>01　 /　 COLOR NOTES</b><h1>책상 위에<br> 여름 한 칸.</h1><p>선명한 파랑과 부드러운 레몬빛으로<br>매일 쓰는 물건에 색을 더했어요.</p><a href="#p0" class="go">데일리 노트 보기　↗</a></div><img src="assets/day/day.webp" alt="데일리 노트, 트리오 펜과 메모 패드"></section>`:'')+`<a href="#kit" class="bundler23">나만의 문구 세트<span>예산에 맞춰 담기 ↗</span></a><section id="goods"><div class="line"><h2>Shop all.</h2><span id="count" aria-live="polite"></span></div><div class="filters"><nav>${cats.map((n,i)=>`<button data-cat="${i}">${n}</button>`).join('')}</nav><div class="search"><input type="search" aria-label="상품 검색" placeholder="상품 검색"><select aria-label="정렬"><option>추천순</option><option>낮은 가격순</option><option>높은 가격순</option></select></div></div><div class="grid"></div></section>`
 const filter=()=>{let ids=goods.map((_,i)=>i).filter(i=>(!cat||goods[i][2]===cat)&&goods[i][0].includes(term.trim()));if(order)ids.sort((a,b)=>(goods[a][1]-goods[b][1])*(order===1?1:-1));q('.grid').innerHTML=cards(ids);q('#count').textContent=ids.length+'개 상품';main.querySelectorAll('button').forEach((x,i)=>x.setAttribute('aria-pressed',cat===i))}
 main.querySelectorAll('button').forEach((x,i)=>x.onclick=()=>{cat=i;filter()});q('input').value=term;q('input').oninput=e=>{term=e.target.value;filter()};q('select').selectedIndex=order;q('select').onchange=e=>{order=e.target.selectedIndex;filter()};filter()
}
const qty=n=>`<div class="qty"><button aria-label="수량 줄이기">−</button><b>${n}</b><button aria-label="수량 늘리기">＋</button></div>`
function pay(data,empty){let sum=0;const rows=Object.entries(data).map(([i,n])=>{const [name,price]=goods[i];sum+=price*n;return {name,price,n}});checkout20('Desk & Day',rows,[[ '택배 배송',sum>=50000?0:3200]],()=>{if(empty)bag={};save();location.hash='list'})}
function product(i){
 let n=1;const [name,price,c,spec,headline,copy,other]=goods[i]
 main.innerHTML=`<a href="#list">← 상품 목록</a><section class="feature view"><div>${image(i)}</div><div><small>DESK & DAY　 /　 ${cats[c]}</small><h1>${name}</h1><strong>${won(price)}</strong><p>${spec}</p><div class="line">${qty(1)}<b id="sum">${won(price)}</b></div><div class="buy"><button id="add">장바구니</button><button class="go">바로 구매</button></div><details open><summary>상품 이야기</summary><p>${copy}</p></details><details><summary>배송과 교환</summary><p>택배 3,200원 · 5만원 이상 무료배송<br>교환 시 포장과 구성품을 보관해 주세요.</p></details></div></section>
 <section class="pair"><div><h2>${headline}</h2><p>${goods[other][0]}와 함께 두면 어떨까요?</p><a href="#p${other}">함께 쓰는 상품 보기 ↗</a></div><a href="#p${other}">${image(other)}</a></section><h2>이런 제품도 있어요.</h2><section class="grid">${cards([1,2,3].map(j=>(i+j)%9))}</section>`
 main.querySelectorAll('.qty button').forEach((b,j)=>b.onclick=()=>{n=Math.min(99,Math.max(1,n+(j?1:-1)));q('.qty b').textContent=n;q('#sum').textContent=won(n*price)})
 q('#add').onclick=()=>{if((bag[i]||0)+n>99){q('#add').textContent='최대 99개';return}bag[i]=(bag[i]||0)+n;save();location.hash='bag'}
 q('.go').onclick=()=>pay({[i]:n},false)
}
function cart(){
 const entries=Object.entries(bag),total=entries.reduce((a,[i,n])=>a+goods[i][1]*n,0),fee=total>=50000?0:3200
 main.innerHTML=`<section class="basket"><h2>장바구니</h2>${entries.length?entries.map(([i,n])=>`<div class="row"><a href="#p${i}">${image(i)}</a><a href="#p${i}">${goods[i][0]}<b>${won(goods[i][1]*n)}</b></a>${qty(n)}<button>삭제</button></div>`).join('')+`<p>상품 금액　${won(total)}　 +　배송비　${won(fee)}</p><button class="go">${won(total+fee)} 주문하기</button>`:'<p>장바구니가 비어 있어요.</p>'}<p><a href="#list">← 쇼핑 계속하기</a></p></section>`
 main.querySelectorAll('.row').forEach((row,j)=>row.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{const [i,n]=entries[j];if(k===2)delete bag[i];else bag[i]=Math.max(1,Math.min(99,n+(k?1:-1)));save();cart()}))
 if(q('.go'))q('.go').onclick=()=>pay(bag,true)
}
function render(){save();let page=location.hash.slice(1);if(page==='kit')bundle23();else if(page==='bag')cart();else if(/^p[0-8]$/.test(page))product(+page[1]);else{if(page==='list'){term='';cat=0}catalog(page!=='list')}scrollTo(0,0)}
window.onhashchange=render;render()
