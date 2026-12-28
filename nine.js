(()=>{
const get=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],money=x=>x.toLocaleString('ko-KR')+'원'
if(get('#orders9')){
 const rows=[['스마트스토어','엽서 20장 세트',20,2,'직접 발송'],['쿠팡','엽서 열 장',10,3,'위탁 배송'],['카페24','엽서 5장',5,4,'취소 요청'],['쿠팡','엽서 10장',10,5,'직접 발송'],['카페24','엽서 20매',20,2,'직접 발송']]
 const modes=['직접 발송','위탁 배송','취소 요청']
 get('#orders9').innerHTML=rows.map(([shop,label,unit,n,status],i)=>'<div><span><b>0'+(i+1)+'　'+shop+'</b><br>'+label+' × '+n+'</span><select aria-label="'+(i+1)+'번 주문 처리 방식">'+modes.map(m=>'<option '+(m===status?'selected':'')+'>'+m+'</option>').join('')+'</select></div>').join('')
 let csv
 function calc(){
  const stock=get('#stock9'),save=get('#download9'),out=get('#result9')
  if(!stock.value||!stock.validity.valid){out.textContent='재고를 0부터 99,999까지 정수로 입력해 주세요.';save.disabled=true;return}
  let left=+stock.value;csv=[]
  const list=all('#orders9 select').map((item,i)=>{
   let [shop,label,u,n]=rows[i],count=u*n,reason=item.value
   if(!item.selectedIndex){
    if(count<=left){left-=count;reason='발송　'+count+'장';csv.push([i+1,shop,label,n,count])}
    else reason='보류　'+(count-left)+'장 부족'
   }
   return '<p>0'+(i+1)+'　'+shop+'<strong>'+reason+'</strong></p>'
  })
  out.innerHTML='<h3>'+csv.length+'건 발송 · 엽서 '+(+stock.value-left)+'장</h3>'+list.join('')+'<p>출고 후 남는 재고<strong>'+left+'장</strong></p>'
  save.disabled=!csv.length
 }
 get('.ops9').oninput=calc;calc()
 get('#download9').onclick=()=>{let link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['\ufeff주문번호,판매처,옵션,묶음 수,엽서 수량(장)\r\n'+csv.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));link.download='세이브애즈-출고체험.csv';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)}
}
})()
