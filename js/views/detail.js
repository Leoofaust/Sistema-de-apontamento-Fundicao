/* Detalhe do apontamento: informações preenchidas e painel de gráficos. */
function charts(r){const u=r.proc==T?'cargas':'t',n=r.proc==T?0:1,x=rit(r),dr=SH.map(s=>recs.find(y=>y.date==r.date&&y.shift==s&&y.mach==r.mach)),mx=Math.max(1,...dr.filter(Boolean).flatMap(y=>[plan(y),bruta(y)]));
 const days=[4,3,2,1,0].map(k=>{const ds=iso(day(k)),L=recs.filter(y=>y.mach==r.mach&&y.date==ds),p=L.reduce((a,y)=>a+plan(y),0);return{ds,v:p?L.reduce((a,y)=>a+bruta(y),0)/p*100:null}}),vs=days.filter(d=>d.v!=null),avg=vs.length?vs.reduce((a,d)=>a+d.v,0)/vs.length:null;
 const diff=x!=null&&avg!=null?x-avg:null;
 let c=`<div class="who"><div class="big ${x==null?'':x>=100?'g':'r'}">${x==null?'–':n1(x)+'%'}</div><p class="note">Ritmo do turno: ${n1(bruta(r),n)} de ${n1(plan(r),n)} ${u} planejadas${diff==null?'':'. '+(diff>=0?'+':'')+n1(diff)+' p.p. em relação à média da máquina nos últimos 5 dias.'}</p></div>`;
 c+=`<h3>Planejado e realizado no dia (${u})</h3>`+dr.map((y,i)=>`<div class="sh ${SH[i]==r.shift?'cur':''}"><div class="cap">${SH[i]}</div>${y?bar('Plan.',plan(y),mx,'p',n1(plan(y),n))+bar('Bruto',bruta(y),mx,'b',n1(bruta(y),n)):'<div class="note">Sem apontamento</div>'}</div>`).join('');
 c+=`<h3>Ritmo diário da máquina</h3>`+days.map(d=>d.v==null?bar(fmt(d.ds),0,140,'p','–'):bar(fmt(d.ds),d.v,140,d.v>=100?'gd':'rd',n1(d.v)+'%',100/140*100)).join('')+`<div class="leg"><span>A linha marca 100%.</span></div>`;
 if(r.proc==LI){const L=[['P1010','l1010'],['P1020','l1020'],['P1520','l1520'],['Concessões','lc']].filter(([,k])=>+r[k]>0);c+=`<h3>Produção por liga (t)</h3>`+(L.length?L.map(([a,k])=>bar(a,+r[k],pb(r),'b',n1(+r[k]))).join(''):'<p class="note">Nenhuma liga informada.</p>')}
 if(r.proc==T){const L=[1,2,3].filter(i=>r['c'+i+'c']);c+=`<h3>Tarugos liberados por carga</h3>`+(L.length?L.map(i=>bar('Carga '+i,+r['c'+i+'t']||0,Math.max(...L.map(j=>+r['c'+j+'t']||0),1),'b',String(r['c'+i+'t']||0))).join(''):'<p class="note">Nenhuma carga informada.</p>')}
 return c}
function vDet(){const r=recs.find(x=>x.id==sel);if(!r)return go('list');const p=(l,v,f)=>`<div class="pr ${f?'full':''}"><div class="lb">${l}</div><div class="vl">${esc(v)||'–'}</div></div>`;
 const u=r.proc==T?'cargas':'t',n=r.proc==T?0:1,ed=canEdit(r);
 let L=`<div class="grid2">${p('Data',fmt(r.date)+'/'+r.date.slice(0,4))}${p('Turno',r.shift)}${p('Máquina',r.mach)}${p('Processo',r.proc)}${p('Operador',r.op)}${p('Registrado em',new Date(r.created).toLocaleString('pt-BR'))}</div>`;
 L+=`<h3>Produção</h3><div class="grid2">${p(r.proc==T?'Carga planejada':'Produção planejada (t)',n1(plan(r),n))}${p(r.proc==T?'Carga bruta':'Produção bruta (t)',n1(bruta(r),n))}`;
 if(r.proc==T)L+=[1,2,3].map(i=>p('Carga '+i,[r['c'+i+'c'],r['c'+i+'l'],r['c'+i+'t']&&r['c'+i+'t']+' tarugos'].filter(Boolean).join(' · '),1)).join('');
 if(r.proc==LI)L+=[['P1010','l1010'],['P1020','l1020'],['P1520','l1520'],['Concessões','lc']].map(([a,k])=>p(a+' (t)',r[k])).join('');
 L+='</div>';
 if(r.proc!=V)L+=`<h3>Limpeza dos fornos</h3><div class="grid2">${[0,1].map(i=>p('Forno '+['20.1','36.5'][i],(r['f'+i+'s']||'')+(r['f'+i+'q']?' ('+r['f'+i+'q']+')':'')+(r['f'+i+'o']?' · '+r['f'+i+'o']:''),1)).join('')}</div>`;
 L+=`<h3>Fusão e empilhadeira</h3><div class="grid2">${p('Fusão',(r.fu||'')+(r.fuo?' · '+r.fuo:''),1)}${p('Empilhadeira',(r.em||'')+(r.emo?' · '+r.emo:''),1)}</div>`;
 if(r.proc!=V)L+=`<h3>Consumo de sucata</h3><div class="grid2">${p('Planejada (t)',r.sp)}${p('Bruta (t)',r.sb)}</div>`;
 L+=`<h3>Ocorrências</h3>${p('Ocorrências do turno',r.ocpv,1)}<h3>Histórico de alterações</h3><ul class="hist">${r.hist.length?r.hist.slice().reverse().map(h=>`<li><b>${esc(h.by)}</b> · ${new Date(h.at).toLocaleString('pt-BR')}<br>${h.ch.map(c=>`${esc(c[0])}: ${esc(c[1])} → ${esc(c[2])}`).join('<br>')}</li>`).join(''):'<li>Nenhuma alteração desde o registro.</li>'}</ul>`;
 $('view').innerHTML=`<div class="acts" style="justify-content:flex-start;margin:0 0 14px"><button class="sec" data-act="back">Voltar</button>${ed?`<button class="pri" data-act="edit" data-id="${r.id}">Editar apontamento</button>`:`<span class="note">${role()=='gestor'?'Seu perfil é somente de consulta.':r.op!=ME?'Você só edita os seus apontamentos.':'O prazo de edição de 24 horas terminou. Peça ao usuário mestre.'}</span>`}</div>
 <div class="split"><div class="card"><div class="ch">Informações preenchidas</div>${L}</div><div class="card"><div class="ch">Painel do turno</div>${charts(r)}</div></div>`}
