window.checkout20=function(brand,rows,methods,done){
 const cash=v=>v.toLocaleString('ko-KR')+'원',total=rows.reduce((a,r)=>a+r.price*r.n,0)
 const dlg=document.createElement('dialog')
 dlg.id='pay20';dlg.setAttribute('aria-labelledby','payTitle')
 dlg.innerHTML='<style>#pay20{position:fixed;inset:0;margin:auto;background:#fff;color:#17212a;max-height:88dvh;border:0;border-radius:18px;width:min(90vw,440px);padding:25px;box-sizing:border-box;overflow:auto;text-align:left;box-shadow:0 24px 80px #0003;font:15px/1.6 Arial,sans-serif;word-break:keep-all}#pay20::backdrop{background:#0a172596;backdrop-filter:blur(5px)}#pay20 *{font-family:inherit;letter-spacing:normal;box-sizing:border-box}#pay20 h2{font-size:25px;line-height:1.3;margin:12px 0}#pay20 button,#pay20 select{display:block;width:100%;font-size:16px;min-height:46px;padding:9px;border:1px solid #cad1da;background:#fff;color:#17212a;border-radius:8px;cursor:pointer;margin:7px 0}#pay20 button.go20{background:#17212a;color:white}#pay20 b,#pay20 label{display:block;margin-top:16px}#pay20 div{display:flex;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid #eee}#pay20 span{flex-shrink:0}#pay20 p{color:#526071;font-size:14px;margin:15px 0;line-height:1.6}</style><small></small><h2 id="payTitle">주문서</h2><article></article><label>받는 방법<select></select></label><div>수령 비용<span></span></div><label>결제 방법<select><option>카드 결제 체험</option><option>간편결제 체험</option></select></label><b></b><p>세이브애즈 체험용 주문입니다. 실제 결제나 배송, 예약은 진행되지 않습니다.</p><button class="go20">주문 완료 체험하기</button><button class="back20">돌아가기</button>'
 document.body.append(dlg)
 const get=s=>dlg.querySelector(s)
 get('small').textContent=brand
 const fee=get('div span'),method=get('select')
 rows.forEach(row=>{const line=document.createElement('div'),cost=document.createElement('span');line.textContent=row.name+' × '+row.n;cost.textContent=cash(row.n*row.price);line.append(cost);get('article').append(line)})
 methods.forEach(([name])=>method.add(new Option(name)))
 method.onchange=()=>{const f=methods[method.selectedIndex][1];fee.textContent=cash(f);get('b').textContent='합계　'+cash(total+f)}
 method.onchange()
 get('.back20').onclick=()=>dlg.close()
 get('.go20').onclick=()=>{get('h2').textContent='주문 체험 완료';get('.go20').remove();get('.back20').textContent='쇼핑 계속하기';get('.back20').onclick=()=>{dlg.close();done()};dlg.querySelectorAll('select').forEach(x=>x.disabled=true);dlg.scrollTop=0;get('.back20').focus({preventScroll:true})}
 dlg.onclose=()=>dlg.remove();dlg.showModal()
}
