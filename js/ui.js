/* Componentes de interface reutilizáveis: aviso, navegação, select, chip de ritmo e barra de gráfico. */
function toast(m){const t=$('toast');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2600)}
function go(p,o={}){pg=p;sel=o.sel??null;edit=o.edit??null;pre=o.pre??null;draw()}
const opt=(arr,v,all)=>`<option value="">${all}</option>`+arr.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('');
const rchip=v=>v==null?'–':`<span class="chip ${v>=100?'g':'r'}">${n1(v)}%</span>`;
const bar=(l,v,max,c,tx,mk)=>`<div class="br"><span>${l}</span><div class="tk"><i class="${c}" style="width:${Math.max(0,Math.min(100,max?v/max*100:0))}%"></i>${mk?`<u style="left:${mk}%"></u>`:''}</div><b>${tx}</b></div>`;
