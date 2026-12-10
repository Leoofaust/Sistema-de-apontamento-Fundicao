/* Acesso do protótipo: contas de demonstração em memória. Será substituído pelo Supabase Auth. */
const USERS=[
 {email:'carlos.mendes@demo.com',senha:'demo123',nome:'Carlos Mendes',role:'op'},
 {email:'ana.ribeiro@demo.com',senha:'demo123',nome:'Ana Ribeiro',role:'op'},
 {email:'joao.pereira@demo.com',senha:'demo123',nome:'João Pereira',role:'op'},
 {email:'marta.souza@demo.com',senha:'demo123',nome:'Marta Souza',role:'mestre'},
 {email:'rafael.lima@demo.com',senha:'demo123',nome:'Rafael Lima',role:'gestor'}];
const ROLE_NOME={op:'Operador',mestre:'Usuário mestre',gestor:'Gestor / Consulta'};
function authMsg(t,ok){const e=$('amsg');e.textContent=t;e.className='amsg'+(ok?' ok':'')}
function authView(v){['login','signup','reset'].forEach(x=>$('f-'+x).hidden=x!==v);authMsg('')}
function enter(u){SESSION=u;ME=u.nome;$('auth').hidden=true;$('rail').hidden=false;$('app').hidden=false;$('uname').textContent=u.nome;$('urole').textContent=ROLE_NOME[u.role];Object.assign(flt,{d:'',r:'',p:'',m:'',s:'',q:''});go('list')}
function leave(){SESSION=null;$('app').hidden=true;$('rail').hidden=true;$('auth').hidden=false;$('lp').value='';authView('login')}
document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>authView(b.dataset.v));
$('f-login').onsubmit=e=>{e.preventDefault();const em=$('le').value.trim().toLowerCase(),u=USERS.find(x=>x.email==em&&x.senha==$('lp').value);if(!u)return authMsg('E-mail ou senha incorretos.');enter(u)};
$('f-signup').onsubmit=e=>{e.preventDefault();const nome=$('sn').value.trim(),em=$('se').value.trim().toLowerCase(),pw=$('sp').value;
 if(pw.length<6)return authMsg('A senha precisa ter pelo menos 6 caracteres.');if(pw!==$('sp2').value)return authMsg('As senhas não conferem.');
 if(USERS.some(x=>x.email==em))return authMsg('Este e-mail já está cadastrado.');
 USERS.push({email:em,senha:pw,nome,role:'op'});authView('login');$('le').value=em;authMsg('Conta criada! Entre com o seu e-mail e a senha.',true)};
$('f-reset').onsubmit=e=>{e.preventDefault();authMsg('Se o e-mail existir, você receberá um link para criar uma nova senha.',true)};
document.querySelectorAll('[data-demo]').forEach(b=>b.onclick=()=>{$('le').value=b.dataset.demo;$('lp').value='demo123';authView('login');$('lp').focus()});
$('logout').onclick=leave;
