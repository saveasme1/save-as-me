(()=>{
const survey=document.querySelector('#survey')
survey.onchange=()=>{
 const a=[...survey.querySelectorAll(':checked')].map(t=>+t.value)
 if(a.length<3)return
 const idx=!a[0]?0:!a[1]?1:a[2]?3:2
 document.querySelector('#result').innerHTML='<a href="stage-'+'abcd'[idx]+'.html">'+['첫 온라인 판매 준비','브랜드·수익성 점검','자사몰과 재구매 과정 점검','주문·물류 자동화'][idx]+' 추천 →</a>'
}
for(let f of document.forms){
 const fmt=x=>x.toLocaleString('ko-KR',{maximumFractionDigits:1})
 function calculate(){
 let [a,b,c,d,e,r]=[...f.querySelectorAll('input')].map(t=>t.valueAsNumber),out=f.querySelector('output')
 if(!f.checkValidity()){out.textContent='입력값의 단위와 범위를 확인해 주세요.';return}
 if(f.id==='margin'){
 let fee=Math.floor((a*Math.round(r*100)+5000)/10000),left=a-b-c-d-e-fee
 out.innerHTML='<b>'+fmt(left)+'원</b>판매 수수료 '+fmt(fee)+'원'+(a?' · 판매가 대비 잔액 '+fmt(left/a*100)+'%':'')+'<span class="eq9">상품값 '+fmt(a)+'원 − 매입 '+fmt(b)+'원 − 포장 '+fmt(c)+'원 − 배송 '+fmt(d)+'원 − 광고 '+fmt(e)+'원 − 수수료 '+fmt(fee)+'원<br>수수료는 '+fmt(a)+'원 × '+r+'%를 원 단위로 반올림한 금액입니다.</span>'
 }else{
 let n=a*b/3600
 out.innerHTML='<b>월 '+fmt(Math.abs(c-d)*n)+'시간 '+(c>=d?'절감':'증가')+'</b>'+fmt(a*b)+'건 기준　'+fmt(n*c)+'시간 → '+fmt(n*d)+'시간<span class="eq9">'+fmt(a)+'건 × '+fmt(b)+'일 × 건당 '+fmt(Math.abs(c-d))+'초 차이 ÷ 3,600<br>시간은 소수 첫째 자리까지 반올림했습니다.</span>'
 }
 }
 f.oninput=calculate;f.onreset=()=>setTimeout(calculate);f.onsubmit=e=>e.preventDefault();calculate()
}
})()
