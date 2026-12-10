/* Regras de cálculo: cargas, produção, planejado, realizado (bruta) e ritmo. */
const cb=r=>[1,2,3].filter(i=>r['c'+i+'c']).length,pb=r=>['l1010','l1020','l1520','lc'].reduce((a,k)=>a+(+r[k]||0),0);
const plan=r=>+(r.proc==T?r.cp:r.pp)||0,bruta=r=>r.proc==T?cb(r):r.proc==V?+r.vb||0:pb(r),rit=r=>plan(r)>0?bruta(r)/plan(r)*100:null;
