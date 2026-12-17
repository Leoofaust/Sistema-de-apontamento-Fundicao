/* ==========================================================================
   auth.js — Login, cadastro e recuperação de senha
   Com Supabase (SB): login real pelo Supabase Auth; o perfil (operador, mestre, gestor) vem da
   tabela "perfis". Sem Supabase: contas de demonstração em memória (USERS).
   ========================================================================== */
// Contas de demonstração (senha demo123). O perfil (role) define o que cada um pode fazer.
const USERS = SB
  ? []
  : [
      {email: 'carlos.mendes@demo.com', senha: 'demo123', nome: 'Carlos Mendes', role: 'op'},
      {email: 'ana.ribeiro@demo.com', senha: 'demo123', nome: 'Ana Ribeiro', role: 'op'},
      {email: 'joao.pereira@demo.com', senha: 'demo123', nome: 'João Pereira', role: 'op'},
      {email: 'marta.souza@demo.com', senha: 'demo123', nome: 'Marta Souza', role: 'mestre'},
      {email: 'rafael.lima@demo.com', senha: 'demo123', nome: 'Rafael Lima', role: 'gestor'}
    ];
// Nome do perfil exibido no canto superior direito.
const ROLE_NOME = {op: 'Operador', mestre: 'Usuário mestre', gestor: 'Gestor', analista: 'Analista'};
// Mostra uma mensagem abaixo do formulário (ok = verde, senão vermelho).
function authMsg(t, ok) {
  const e = $('amsg');
  e.textContent = t;
  e.className = 'amsg' + (ok ? ' ok' : '');
  authFim();
}
// Carregando o login: dentro do botão, uma gota de metal enche a lingoteira e o texto muda a cada etapa (a animação não reinicia entre etapas).
const AUTH_LOADER =
  '<svg class="ldr" viewBox="0 0 20 12" width="48" height="29" shape-rendering="crispEdges" aria-hidden="true">' +
  '<rect class="mold" x="2" y="4" width="16" height="1"/><rect class="mold" x="2" y="4" width="1" height="6"/><rect class="mold" x="17" y="4" width="1" height="6"/><rect class="mold" x="2" y="9" width="16" height="1"/>' +
  '<rect class="liq" x="3" y="5" width="14" height="4"/><rect class="drop" x="9" y="0" width="2" height="2"/></svg><span></span>';
function authLoad(t) {
  const f = $('f-login'),
    b = f.querySelector('button.pri');
  if (!f.classList.contains('busy')) {
    f.classList.add('busy');
    b.dataset.t = b.innerHTML;
    b.innerHTML = AUTH_LOADER;
    $('amsg').textContent = '';
    $('amsg').className = 'amsg';
  }
  b.lastChild.textContent = t;
  b.disabled = true;
  b.setAttribute('aria-live', 'polite');
}
// Volta o botão ao normal.
function authFim() {
  const f = $('f-login'),
    b = f.querySelector('button.pri');
  if (f.classList.contains('busy')) {
    f.classList.remove('busy');
    b.innerHTML = b.dataset.t;
  }
  b.disabled = false;
}
// Alterna entre os formulários: 'login', 'signup' (criar conta), 'reset' (recuperar senha) e 'newpw' (nova senha).
function authView(v) {
  ['login', 'signup', 'reset', 'newpw'].forEach(x => ($('f-' + x).hidden = x !== v));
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
  if (u.role == 'mestre') memBadge();
}
// Sai do sistema e volta para a tela de login.
function leave() {
  SESSION = null;
  membros = [];
  if (SB) {
    recs = [];
    Object.keys(stock).forEach(k => delete stock[k]);
  }
  $('app').hidden = true;
  $('rail').hidden = true;
  $('auth').hidden = false;
  $('lp').value = '';
  authView('login');
}
// Links que trocam de formulário (data-v) e envio dos três formulários.
document.querySelectorAll('[data-v]').forEach(b => (b.onclick = () => authView(b.dataset.v)));
// Traduz mensagens de erro do Supabase Auth.
function authErro(e) {
  const m = (e && e.message) || '';
  if (/Invalid login/i.test(m)) return 'E-mail ou senha incorretos.';
  if (/Email not confirmed/i.test(m)) return 'Confirme o e-mail pelo link que enviamos antes de entrar.';
  if (/Database error saving new user/i.test(m))
    return 'Este e-mail não está autorizado a criar conta. Fale com o administrador.';
  if (/already registered/i.test(m)) return 'Este e-mail já está cadastrado.';
  if (/password/i.test(m))
    return 'Senha fraca ou inválida. Use pelo menos 8 caracteres, com letras e números.';
  if (/rate limit|too many/i.test(m)) return 'Muitas tentativas. Aguarde alguns minutos.';
  if (/Failed to fetch|NetworkError/i.test(m)) return 'Sem conexão com o servidor. Tente de novo.';
  return 'Não foi possível concluir. Tente novamente.';
}
// Depois do login: lê o perfil da conta, carrega os dados do banco e entra no sistema.
async function enterSb(user, etapa) {
  const {data: p, error} = await SB.from('perfis').select('id,email,nome,papel').eq('id', user.id).single();
  if (error || !p) throw error || new Error('perfil');
  if (etapa) etapa('Carregando seus apontamentos…');
  await dbLoad();
  enter({id: p.id, email: p.email, nome: p.nome, role: p.papel});
}
// ===== Modo Supabase =====
if (SB) {
  // Esconde os avisos do protótipo.
  $('demo').hidden = true;
  $('demopill').hidden = true;
  let recovery = false;
  // Entrar.
  $('f-login').onsubmit = async e => {
    e.preventDefault();
    authLoad('Verificando acesso…');
    const {data, error} = await SB.auth.signInWithPassword({
      email: $('le').value.trim().toLowerCase(),
      password: $('lp').value
    });
    if (error) return authMsg(authErro(error));
    try {
      await enterSb(data.user, authLoad);
      authMsg('');
    } catch (x) {
      await SB.auth.signOut();
      authMsg('Não foi possível carregar o seu perfil. Tente novamente.');
    }
  };
  // Criar conta: o banco só aceita e-mails autorizados e cria a conta como Operador (exceto o mestre cadastrado).
  $('f-signup').onsubmit = async e => {
    e.preventDefault();
    const pw = $('sp').value,
      em = $('se').value.trim().toLowerCase();
    if (pw.length < 8) return authMsg('A senha precisa ter pelo menos 8 caracteres.');
    if (pw !== $('sp2').value) return authMsg('As senhas não conferem.');
    authMsg('Criando conta…', true);
    const {data, error} = await SB.auth.signUp({
      email: em,
      password: pw,
      options: {data: {nome: $('sn').value.trim()}, emailRedirectTo: location.href.split('#')[0]}
    });
    if (error) return authMsg(authErro(error));
    if (data.session) await SB.auth.signOut();
    authView('login');
    $('le').value = em;
    authMsg('Conta criada! Confirme o e-mail pelo link que enviamos e depois entre.', true);
  };
  // Recuperar senha: envia o e-mail com o link (a resposta é sempre a mesma, para não revelar quem tem conta).
  $('f-reset').onsubmit = async e => {
    e.preventDefault();
    await SB.auth.resetPasswordForEmail($('re').value.trim().toLowerCase(), {
      redirectTo: location.href.split('#')[0]
    });
    authMsg('Se o e-mail existir, você receberá um link para criar uma nova senha.', true);
  };
  // Nova senha (tela aberta pelo link do e-mail de recuperação).
  $('f-newpw').onsubmit = async e => {
    e.preventDefault();
    if ($('np').value !== $('np2').value) return authMsg('As senhas não conferem.');
    const {error} = await SB.auth.updateUser({password: $('np').value});
    if (error) return authMsg(authErro(error));
    recovery = false;
    await SB.auth.signOut();
    authView('login');
    authMsg('Senha alterada! Entre com a nova senha.', true);
  };
  // Eventos do Supabase: link de recuperação aberto e sessão já existente ao abrir a página.
  SB.auth.onAuthStateChange((ev, ses) => {
    if (ev == 'PASSWORD_RECOVERY') {
      recovery = true;
      authView('newpw');
    }
  });
  SB.auth.getSession().then(({data}) => {
    if (data.session && !recovery && !/type=recovery/.test(location.hash))
      enterSb(data.session.user).catch(() => {});
  });
}

// ===== Modo demonstração =====
if (!SB) {
  // Os avisos do protótipo começam escondidos no HTML e só aparecem aqui (evita piscar no modo com banco).
  $('demo').hidden = false;
  $('demopill').hidden = false;
  $('f-login').onsubmit = e => {
    e.preventDefault();
    const em = $('le').value.trim().toLowerCase(),
      u = USERS.find(x => x.email == em && x.senha == $('lp').value);
    if (!u) return authMsg('E-mail ou senha incorretos.');
    enter(u);
  };
  // Criar conta: valida senha (mínimo 8, confirmação) e e-mail repetido. Toda conta nova é Operador.
  $('f-signup').onsubmit = e => {
    e.preventDefault();
    const nome = $('sn').value.trim(),
      em = $('se').value.trim().toLowerCase(),
      pw = $('sp').value;
    if (pw.length < 8) return authMsg('A senha precisa ter pelo menos 8 caracteres.');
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
}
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
$('logout').onclick = async () => {
  if (SB) await SB.auth.signOut();
  leave();
};
