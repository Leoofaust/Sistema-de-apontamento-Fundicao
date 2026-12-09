/* Funções utilitárias: DOM, escape de HTML, datas e formatação numérica. */
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const day=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-n);return d};
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const fmt=s=>s.split('-').reverse().slice(0,2).join('/');
const n1=(v,n=1)=>v==null||isNaN(v)?'–':v.toLocaleString('pt-BR',{minimumFractionDigits:n,maximumFractionDigits:n});
const addDays=(ds,n)=>{const d=new Date(ds+'T00:00:00');d.setDate(d.getDate()+n);return iso(d)};
const endOf=(ds,s)=>new Date(new Date(ds+'T00:00:00').getTime()+(START[s]+8)*36e5);
