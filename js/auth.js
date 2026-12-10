/* ==========================================================================
   auth.js — Login, cadastro e recuperação de senha
   Protótipo: as contas de demonstração ficam em memória (USERS).
   Será substituído pelo Supabase Auth, mantendo as mesmas telas.
   ========================================================================== */
// Contas de demonstração (senha demo123). O perfil (role) define o que cada um pode fazer.
const USERS = [
  {email: 'carlos.mendes@demo.com', senha: 'demo123', nome: 'Carlos Mendes', role: 'op'},
  {email: 'ana.ribeiro@demo.com', senha: 'demo123', nome: 'Ana Ribeiro', role: 'op'},
  {email: 'joao.pereira@demo.com', senha: 'demo123', nome: 'João Pereira', role: 'op'},
  {email: 'marta.souza@demo.com', senha: 'demo123', nome: 'Marta Souza', role: 'mestre'},
  {email: 'rafael.lima@demo.com', senha: 'demo123', nome: 'Rafael Lima', role: 'gestor'}
];
// Nome do perfil exibido no canto superior direito.
const ROLE_NOME = {op: 'Operador', mestre: 'Usuário mestre', gestor: 'Gestor / Consulta'};
// Mostra uma mensagem abaixo do formulário (ok = verde, senão vermelho).
function authMsg(t, ok) {
  const e = $('amsg');
  e.textContent = t;
  e.className = 'amsg' + (ok ? ' ok' : '');
}
// Alterna entre os formulários: 'login', 'signup' (criar conta) e 'reset' (recuperar senha).
function authView(v) {
  ['login', 'signup', 'reset'].forEach(x => ($('f-' + x).hidden = x !== v));
  authMsg('');
}
// Entra no sistema: guarda a sessão, mostra o menu e abre o Painel do dia.
function enter(u) {
  SESSION = u;
  ME = u.nome;
  $('auth').hidden = true;
  $('rail').hidden = false;
  $('app').hidden = false;
  $('uname').textContent = u.nome;
  $('urole').textContent = ROLE_NOME[u.role];
  Object.assign(flt, {d: '', r: '', p: '', m: '', s: '', q: ''});
  go('list');
}
// Sai do sistema e volta para a tela de login.
function leave() {
  SESSION = null;
  $('app').hidden = true;
  $('rail').hidden = true;
  $('auth').hidden = false;
  $('lp').value = '';
  authView('login');
}
// Links que trocam de formulário (data-v) e envio dos três formulários.
document.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => authView(b.dataset.v)));
$('f-login').onsubmit = e => {
  e.preventDefault();
  const em = $('le').value.trim().toLowerCase(),
    u = USERS.find(x => x.email == em && x.senha == $('lp').value);
  if (!u) return authMsg('E-mail ou senha incorretos.');
  enter(u);
};
// Criar conta: valida senha (mínimo 6, confirmação) e e-mail repetido. Toda conta nova é Operador.
$('f-signup').onsubmit = e => {
  e.preventDefault();
  const nome = $('sn').value.trim(),
    em = $('se').value.trim().toLowerCase(),
    pw = $('sp').value;
  if (pw.length < 6) return authMsg('A senha precisa ter pelo menos 6 caracteres.');
  if (pw !== $('sp2').value) return authMsg('As senhas não conferem.');
  if (USERS.some(x => x.email == em)) return authMsg('Este e-mail já está cadastrado.');
  USERS.push({email: em, senha: pw, nome, role: 'op'});
  authView('login');
  $('le').value = em;
  authMsg('Conta criada! Entre com o seu e-mail e a senha.', true);
};
// Recuperar senha: no protótipo só mostra o aviso (o envio real virá com o Supabase).
$('f-reset').onsubmit = e => {
  e.preventDefault();
  authMsg('Se o e-mail existir, você receberá um link para criar uma nova senha.', true);
};
// Botões de demonstração: preenchem e-mail e senha de uma conta de exemplo.
document.querySelectorAll('[data-demo]').forEach(
  b =>
    (b.onclick = () => {
      $('le').value = b.dataset.demo;
      $('lp').value = 'demo123';
      authView('login');
      $('lp').focus();
    })
);
// Botão Sair.
$('logout').onclick = leave;
