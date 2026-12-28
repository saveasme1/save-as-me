(()=>{
const {one,many}=AS23
const cases=[
 ['포장비','두 메뉴를 한 가지 포장으로 출시할 수 있을까요?','두 메뉴의 포장재를 따로 주문하면 메뉴마다 최소 수량을 맞춰야 합니다.','까치산은 공통 파우치에 메뉴를 구분해 표시했습니다. 첫 주문 수량을 줄이고, 어떤 메뉴가 더 잘 팔리는지 보고 다음 발주량을 정할 수 있습니다.','pouch','까치산 공통 파우치','kkachi.html','포장 개발 과정'],
 ['맞춤 주문','주문이 들어올 때마다 도안을 다시 찾고 있나요?','주문서와 메신저로 받은 이미지가 따로 있으면, 누구의 파일인지 확인하는 데 시간이 듭니다.','메이커브릿지에서는 고객이 직접 도안을 편집합니다. 판매자는 주문에 연결된 파일을 열어 제작할 수 있습니다.','lite/pod-design','메이커브릿지에서 도안을 편집하는 화면','photocard.html#edit','편집기 사용해 보기'],
 ['상품 선택','꽃 이름을 몰라도 주문할 수 있을까요?','꽃의 종류부터 묻는다면 선물이 급한 사람은 첫 화면에서 망설일 수 있습니다.','애즈플라워는 직접 한 송이씩 고르는 길과 추천을 받는 길, 완성된 꽃다발을 바로 고르는 길을 나눴습니다.','portfolio/bloom','애즈플라워 꽃다발','asflower.html','주문 화면 살펴보기'],
 ['출고','같은 상품인데 판매처마다 이름이 다르다면?','어느 곳에서는 엽서 20장, 다른 곳에서는 10장 두 묶음으로 팔립니다. 주문 수만 보고 포장하면 실제 수량이 어긋납니다.','물류센터에서 쓰는 낱개 수량으로 변환하고, 취소 요청과 위탁 배송은 직접 출고할 목록에서 제외합니다.','lite/warehouse8','상품을 보관하는 물류센터','system.html#system','출고 목록 만들어 보기']]
const el=one('#about')
el.insertAdjacentHTML('beforeend',`<section class="as23 decisions23"><div class="switch23" role="group" aria-label="운영 과정에서 해결한 문제">${cases.map(([name],i)=>`<button data-choice23="${i}">${name}</button>`).join('')}</div><div class="decision23" aria-live="polite"></div></section>`)
function select(i){
 const [name,title,before,after,img,alt,url,cta]=cases[i]
 many('[data-choice23]').forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 one('.decision23').innerHTML=`<div><img src="assets/${img}.webp" loading="lazy" alt="${alt}"></div><div><h3>${title}</h3><p>${before}</p><p>${after}</p><a href="${url}">${cta} ↗</a></div>`
}
many('[data-choice23]').forEach((b,i)=>b.onclick=()=>select(i));select(0)
const jump=one('#services .jump')
if(!one('.jumpPlan23')&&jump)jump.insertAdjacentHTML('afterend','<a class="jumpPlan23" href="plan.html">출시일에 맞춰 일정 짜기 ↗</a>')
})()
