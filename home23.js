(()=>{
const {one,many}=AS23
const cases=[
 ['택배 판매','우리 가게 음식도 택배로 팔 수 있을까요?','화곡동 까치산 냉면·김치찌개는 식사를 마친 손님이 집에 돌아가서도 주문할 수 있도록 매장용 QR 안내물을 만들었습니다.','밥과 반찬까지 나오는 식당과 달리 택배 상품은 찌개 한 팩이 기본입니다. 주문할 때 무엇이 오는지 사진으로 보여 주고, 집에서 끓이는 법은 영상으로 담았습니다.','portfolio/stew','까치산 김치찌개','kkachi.html','식당에서 온라인 판매를 시작한 과정'],
 ['맞춤 주문','어떤 주문에 쓸 사진인지 일일이 찾으세요?','주문은 쇼핑몰로 받고 사진은 따로 받으면, 제작 전에 주문자와 파일을 일일이 맞춰 봐야 합니다.','메이커브릿지에서는 고객이 사진과 문구를 넣어 시안을 만들고 바로 주문합니다. 판매자는 주문을 열어 해당 시안과 제작 파일을 확인합니다.','lite/pod-design','포토카드 편집 화면','photocard.html#edit','포토카드 만들어 보기'],
 ['상품 선택','꽃 이름을 모르면 어디부터 골라야 할까요?','꽃 종류를 고르고 싶은 손님도 있고, 생일 선물이라고만 말하고 꽃집에 맡기고 싶은 손님도 있습니다.','애즈플라워에서는 원하는 꽃을 한 송이씩 담거나 선물할 사람에 맞춰 추천받을 수 있습니다. 시간이 없다면 완성된 꽃다발을 바로 주문하면 됩니다.','portfolio/bloom','애즈플라워 꽃다발','asflower.html','꽃 주문 화면 보기'],
 ['주문 정리','엽서 두 세트, 몇 장을 보내야 할까요?','한 판매처는 10장씩, 다른 판매처는 20장씩 묶어 팝니다. 같은 두 세트라도 포장할 수량은 다릅니다.','주문을 모을 때부터 묶음 수를 낱장으로 바꿔 계산합니다. 취소 요청이 들어왔거나 물류센터에서 대신 보내는 주문은 직접 포장할 목록에서 뺍니다.','lite/warehouse8','물류센터의 선반','system.html#system','주문 다섯 건으로 직접 해 보기']]
many('[data-go24]').forEach(b=>b.addEventListener('click',()=>one('[data-path="'+b.dataset.go24+'"]')?.click()))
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
