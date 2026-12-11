/* ==========================================================================
   views/members.js — Membros (somente para o usuário mestre)
   Duas abas: "Novos" (contas que ainda não foram analisadas pelo mestre) e "Todos".
   O mestre define o perfil de cada pessoa: Operador, Usuário mestre, Gestor ou Analista.
   Todo cadastro novo entra como Operador até o mestre confirmar.
   ========================================================================== */
// Aba aberta ('novos' ou 'todos'), lista de membros em memória e texto da busca.
let memTab = 'novos',
  membros = [],
  memQ = '';

// Perfis que o mestre pode atribuir (ROLE_NOME vem de auth.js).
const PAPEIS = ['op', 'mestre', 'gestor', 'analista'];

// Carrega a lista de membros: do banco (Supabase) ou, na demonstração, das contas de exemplo.
async function memLoad() {
  if (SB) {
    const {data, error} = await SB.from('perfis')
      .select('id,email,nome,papel,revisado,criado_em')
      .order('criado_em', {ascending: false});
    if (error) throw error;
    membros = data;
  } else {
    membros = USERS.map((u, i) => ({
      id: u.email,
      email: u.email,
      nome: u.nome,
      papel: u.role,
      revisado: u.revisado ?? i > 1,
      criado_em: new Date(Date.now() - i * 864e5).toISOString()
    }));
  }
}

// Grava o perfil escolhido e marca o membro como analisado.
async function memSalvar(id, papel) {
  if (SB) {
    const {error} = await SB.from('perfis').update({papel, revisado: true}).eq('id', id);
    if (error) throw error;
  } else {
    const u = USERS.find(x => x.email == id);
    u.role = papel;
    u.revisado = true;
  }
}

// Uma linha de membro: nome, e-mail, data de cadastro, seletor de perfil e botão.
function memRow(m, novo) {
  const eu = SESSION && (SESSION.id ? SESSION.id == m.id : SESSION.email == m.email);
  return `<div class="mrow"><div class="mwho"><b>${esc(m.nome)}</b>${eu ? ' <span class="chip g">Você</span>' : ''}<span class="note">${esc(m.email)} · cadastro em ${fmt(m.criado_em.slice(0, 10))}/${m.criado_em.slice(0, 4)}</span></div><select data-mid="${esc(m.id)}" aria-label="Perfil de ${esc(m.nome)}" ${eu ? 'disabled' : ''}>${PAPEIS.map(p => `<option value="${p}" ${p == m.papel ? 'selected' : ''}>${ROLE_NOME[p]}</option>`).join('')}</select>${eu ? '<span></span>' : `<button class="${novo ? 'pri' : 'sec'}" data-act="msave" data-id="${esc(m.id)}">${novo ? 'Confirmar' : 'Salvar'}</button>`}</div>`;
}

// Desenha as abas e a lista com o que já está em memória (membros).
function memDraw() {
  const novos = membros.filter(m => !m.revisado),
    q = memQ.toLowerCase(),
    todos = membros.filter(m => !q || (m.nome + ' ' + m.email).toLowerCase().includes(q));
  $('view').innerHTML =
    `<div class="mtabs"><button class="${memTab == 'novos' ? 'on' : ''}" data-act="mtab" data-t="novos">Novos${novos.length ? ` <span class="bdg">${novos.length}</span>` : ''}</button><button class="${memTab == 'todos' ? 'on' : ''}" data-act="mtab" data-t="todos">Todos (${membros.length})</button></div>` +
    (memTab == 'novos'
      ? `<p class="note" style="margin:0 0 12px">Contas criadas recentemente. Até você confirmar, cada pessoa tem o perfil Operador. Escolha o perfil e clique em Confirmar.</p><div class="card mlist">${novos.length ? novos.map(m => memRow(m, true)).join('') : '<p class="emp">Nenhum usuário novo para analisar.</p>'}</div>`
      : `<div class="card" style="margin-bottom:12px"><label class="fl">Buscar<input id="f_mq" value="${esc(memQ)}" placeholder="Nome ou e-mail"></label></div><div class="card mlist">${todos.length ? todos.map(m => memRow(m, false)).join('') : '<p class="emp">Nenhum membro encontrado.</p>'}</div>`);
  // Total de novos no botão do menu.
  $('membadge').textContent = novos.length || '';
}
// Tela Membros: mostra o que já existe e atualiza a lista do banco em seguida.
async function vMem() {
  if (role() != 'mestre') return go('list');
  memDraw();
  try {
    await memLoad();
    if (pg == 'mem') memDraw();
  } catch (e) {
    toast('Não foi possível carregar os membros.');
  }
}
// Atualiza só o contador de novos no menu (chamada ao entrar no sistema, para o mestre).
async function memBadge() {
  try {
    await memLoad();
    $('membadge').textContent = membros.filter(m => !m.revisado).length || '';
  } catch (e) {
    console.warn(e);
  }
}
