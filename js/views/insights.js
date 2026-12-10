/* Insights: dashboard somente de visualização (últimos 7 dias, respeita os filtros). */
function vIns(){
 const we=flt.d||iso(day(0)),dts=Array.from({length:7},(_,i)=>addDays(we,i-6)),ms=scope(),sh=flt.s?[flt.s]:SH,avgOf=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 const R=recs.filter(r=>dts.includes(r.date)&&ms.some(x=>x.m==r.mach)&&(!flt.s||r.shift==flt.s)),rv=r=>rit(r);
 const rs=R.map(rv).filter(v=>v!=null),avg=avgOf(rs),ok=rs.filter(v=>v>=100).length;
 let pend=0;dts.forEach(d=>sh.forEach(s=>{const i=SH.indexOf(s);if(endOf(d,i)>new Date())return;ms.forEach(x=>{if(!recs.some(y=>y.date==d&&y.shift==s&&y.mach==x.m))pend++})}));
 const alt=R.filter(r=>r.hist.length).length,lim=R.reduce((a,r)=>a+(r.f0s=='Não')+(r.f1s=='Não'),0),irr=R.reduce((a,r)=>a+(r.fu=='Irregular')+(r.em=='Irregular'),0);
 const kp=(b,s)=>`<div class="kp"><b>${b}</b><span>${s}</span></div>`;
 /* colunas Planejado x Realizado por turno do dia selecionado, um gráfico por processo (unidades diferentes não se somam) */
 const mx=120,rd=repDay(),pcol=p=>{const u=p==T?'cargas':'t',rr=SH.map(sn=>R.filter(r=>r.proc==p&&r.date==rd&&r.shift==sn)),pl=rr.map(a=>a.reduce((x,r)=>x+plan(r),0)),rl=rr.map(a=>a.reduce((x,r)=>x+bruta(r),0)),
  W=640,H=230,B=28,T0=24,M=Math.max(1,...pl,...rl),y=v=>T0+(H-T0-B)*(1-v/M),bw=W/3,lab=v=>p==T?v:n1(v);
  return `<div class="card" style="margin-top:14px"><div class="ch">Planejado vs Realizado · ${p} (${u}) · ${fmt(rd)}</div><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planejado vs realizado por turno, ${p}" style="width:100%;height:auto;max-width:100%"><line x1="8" x2="${W-8}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>${SH.map((sn,i)=>{const w=bw*.22,x=i*bw+bw/2-w-4;return `<rect x="${x}" y="${y(pl[i])}" width="${w}" height="${y(0)-y(pl[i])}" fill="#17375e"/><rect x="${x+w+8}" y="${y(rl[i])}" width="${w}" height="${y(0)-y(rl[i])}" fill="#4a90d9"/><text x="${x+w/2}" y="${y(pl[i])-6}" text-anchor="middle" font-size="12" fill="var(--ink)">${lab(pl[i])}</text><text x="${x+w*1.5+8}" y="${y(rl[i])-6}" text-anchor="middle" font-size="12" fill="var(--ink)">${lab(rl[i])}</text><text x="${i*bw+bw/2}" y="${H-8}" text-anchor="middle" font-size="12" fill="var(--mut)">${sn}</text>`}).join('')}</svg><div class="leg"><span><i style="display:inline-block;width:10px;height:10px;margin-right:5px;background:#17375e"></i>Planejado</span><span><i style="display:inline-block;width:10px;height:10px;margin-right:5px;background:#4a90d9"></i>Realizado</span></div></div>`},
 cols=Object.keys(MACH).filter(p=>ms.some(x=>x.p==p)).map(pcol).join('');
 const hb=(l,v)=>v==null?`<div class="br"><span>${l}</span><div class="tk"></div><b>–</b></div>`:bar(l,v,mx,v>=100?'gd':'rd',n1(v)+'%',100/mx*100);
 const byM=ms.map(x=>hb(x.m,avgOf(R.filter(r=>r.mach==x.m).map(rv).filter(v=>v!=null)))).join(''),
  byS=SH.map(s=>hb(s,avgOf(R.filter(r=>r.shift==s).map(rv).filter(v=>v!=null)))).join(''),
  byP=Object.keys(MACH).filter(p=>ms.some(x=>x.p==p)).map(p=>hb(p,avgOf(R.filter(r=>r.proc==p).map(rv).filter(v=>v!=null)))).join('');
 const oc=R.filter(r=>r.ocpv&&r.ocpv!='Sem ocorrências.').sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(r=>`<tr><td>${fmt(r.date)}</td><td>${r.shift}</td><td>${esc(r.mach)}</td><td>${esc(r.ocpv)}</td></tr>`).join('');
 const rank=ms.map(x=>({m:x.m,v:avgOf(R.filter(r=>r.mach==x.m).map(rv).filter(v=>v!=null))})).filter(x=>x.v!=null).sort((a,b)=>a.v-b.v)[0];
 $('view').innerHTML=`<div class="acts" style="margin:0 0 14px"><button class="sec" data-act="back">← Voltar ao painel</button></div>
 <div class="kpis">${kp(avg==null?'–':n1(avg)+'%','Ritmo médio')}${kp(rs.length?Math.round(ok/rs.length*100)+'%':'–','Turnos com ritmo ≥ 100%')}${kp(pend,'Turnos pendentes')}${kp(alt,'Registros alterados')}${kp(lim,'Limpezas não realizadas')}${kp(irr,'Equipamentos irregulares')}</div>
 <p class="note">Período: ${fmt(dts[0])} a ${fmt(dts[6])}/${we.slice(0,4)} · ${ms.length} máquina(s) · ${R.length} apontamentos. Ritmo = produção bruta ÷ planejada.${rank&&rank.v<100?` Menor ritmo: <b>${esc(rank.m)}</b> (${n1(rank.v)}%).`:''}</p>
 ${cols}
 <div class="grid2" style="margin-top:14px"><div class="card"><div class="ch">Ritmo por máquina</div>${byM}</div><div class="card"><div class="ch">Ritmo por turno</div>${byS}<div class="ch" style="margin-top:18px">Ritmo por processo</div>${byP}</div></div>
 <div class="card" style="margin-top:14px"><div class="ch">Ocorrências recentes</div>${oc?`<div class="tw"><table><thead><tr><th>Data</th><th>Turno</th><th>Máquina</th><th>Ocorrência</th></tr></thead><tbody>${oc}</tbody></table></div>`:'<p class="note">Nenhuma ocorrência no período.</p>'}</div>`}
