/* Relatório do dia: resumo da máquina, ritmo por turno e detalhes de cada turno (pensado para celular). */
function repHtml(){const d=repDay(),f=(v,n)=>v==null?'–':n1(v,n),pc=(b,p)=>p>0?b/p*100:null;
 const kv=(k,v)=>v===''||v==null?'':`<div class="kv"><span>${k}</span><b>${esc(v)}</b></div>`;
 const out=scope().map(x=>{
  const col=SH.map(s=>recs.find(r=>r.date==d&&r.shift==s&&r.mach==x.m)),Tr=x.p==T,n=Tr?0:1,u=Tr?'cargas':'t',
  P=col.map(r=>r?plan(r):null),B=col.map(r=>r?bruta(r):null),sp=P.reduce((a,b)=>a+b,0),sb=B.reduce((a,b)=>a+b,0),rm=pc(sb,sp);
  const rows=SH.map((s,i)=>`<tr><td><b>${s}</b></td><td>${col[i]?f(P[i],n):'–'}</td><td>${col[i]?f(B[i],n):'–'}</td><td>${col[i]?rchip(pc(B[i],P[i])):'<span class="note">Sem registro</span>'}</td></tr>`).join('');
  const det=SH.map((s,i)=>{const r=col[i];if(!r)return '';
   let h='';
   if(Tr)h+=[1,2,3].map(k=>kv('Carga '+k,[r['c'+k+'c'],r['c'+k+'l'],r['c'+k+'t']].filter(Boolean).join(' · '))).join('');
   if(x.p==LI)h+=kv('P1010',r.l1010)+kv('P1020',r.l1020)+kv('P1520',r.l1520)+kv('Concessões',r.lc);
   if(x.p!=V)h+=['20.1','36.5'].map((o,k)=>kv('Forno '+o,(r['f'+k+'s']||'')+(r['f'+k+'q']?' ('+r['f'+k+'q']+')':'')+(r['f'+k+'o']?' · '+r['f'+k+'o']:''))).join('');
   h+=kv('Fusão',(r.fu||'')+(r.fuo?' · '+r.fuo:''))+kv('Empilhadeira',(r.em||'')+(r.emo?' · '+r.emo:''));
   if(x.p!=V)h+=kv('Sucata plan. (t)',r.sp)+kv('Sucata bruta (t)',r.sb);
   h+=kv('Operador',r.op)+kv('Ocorrências',r.ocpv);
   return `<details class="dt"><summary><b>${s}</b><span>Detalhes do turno</span></summary><div class="kvs">${h}</div></details>`}).join('');
  return `<div class="card rp"><div class="ch blue">${x.m} · ${x.p}</div>
   <div class="sumr"><div><span>Planejado (${u})</span><b>${f(sp,n)}</b></div><div><span>Realizado (${u})</span><b>${f(sb,n)}</b></div><div><span>Ritmo do dia</span><b>${sp?rchip(rm):'–'}</b></div></div>
   <table class="hdc rt"><thead><tr><th>Turno</th><th>Plan.</th><th>Real.</th><th>Ritmo</th></tr></thead><tbody>${rows}</tbody></table>${det}</div>`}).join('');
 return `<div class="rep">${out}</div><p class="note">Relatório de ${fmt(d)}/${d.slice(0,4)}. Ritmo = realizado ÷ planejado. Verde: 100% ou mais. Vermelho: abaixo de 100%.</p>`}
