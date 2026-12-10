/* Estado da aplicação, filtros e permissões por perfil. */
let SESSION=null;const role=()=>SESSION?SESSION.role:'op',canEdit=r=>role()=='mestre'||(role()=='op'&&r.op==ME&&Date.now()-r.created<WIN),canNew=()=>role()!='gestor';
let pg='list',sel=null,edit=null,pre=null;const flt={d:'',r:'',p:'',m:'',s:'',q:''},repDay=()=>flt.r||flt.d||iso(day(0));
const scope=()=>MS.filter(x=>(!flt.p||x.p==flt.p)&&(!flt.m||x.m==flt.m));
