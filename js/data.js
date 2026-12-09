/* Dados de exemplo em memória (apontamentos e estoque de tarugos). Será substituído pelo Supabase. */
const OC=['Sem ocorrências.','Troca de panela no forno 2.','Falha no sistema de areia, 20 min parado.','Temperatura de vazamento abaixo do alvo na corrida 6.','Manutenção preventiva na linha de macharia.'];
let recs=[],id=1;
for(let d=4;d>=0;d--)for(let s=0;s<3;s++){const ds=iso(day(d)),end=endOf(ds,s);if(end>new Date()||(d==1&&s==1)||(d==3&&s==2))continue;
 MS.forEach((M,mi)=>{const k=d*3+s+mi*5;if((k+mi)%11==0)return;const pp=[76,77,77][s],q=Math.round(pp*(.75+k%6*.1));
 recs.push({id:id++,date:ds,shift:SH[s],mach:M.m,proc:M.p,op:OPS[k%4],cp:2,pp,vb:M.p==V?q:'',c1c:''+(1250+k),c1l:'6063/02',c1t:84,c2c:k%3?'':''+(1300+k),c2l:k%3?'':'6060/95',c2t:k%3?'':84,c3c:'',c3l:'',c3t:'',l1010:'',l1020:q,l1520:'',lc:'',f0s:'Sim',f0q:'',f0o:'',f1s:k%4?'Sim':'Não',f1q:'',f1o:k%4?'':'Outra prioridade operacional',fu:'Conforme',fuo:'',em:k%7?'Conforme':'Irregular',emo:k%7?'':'Problema na garra, aguardando manutenção',sp:Math.round(q*1.05),sb:Math.round(q*(1.02+k%3*.04)),ocpv:OC[k%5],created:end.getTime(),hist:[]})})}
recs[recs.length-1].hist.push({by:'Marta Souza',at:Date.now()-36e5,ch:[['Liga P1020 (t)','76','80']]});
const STK=[['6 T7 1256','6063/02','mi','Inteira'],['6 T7 1254','6060/95','EXP','Meia carga'],['6 T7 1255','6063/14','mi','Inteira']];
const stock={};[0,1].forEach(n=>{stock[iso(day(n))]=Array.from({length:8},(_,i)=>{const a=STK[i];return a?{id:a[0],liga:a[1],ent:iso(day(-2)),cli:a[2],obs:a[3]}:{id:'',liga:'',ent:'',cli:'',obs:''}})});
