/* ==========================================================================
   router.js — Barra de filtros, desenho da página e troca de telas
   draw() redesenha o cabeçalho, a barra de filtros e a tela atual.
   view() só redesenha a tela (usado quando os filtros mudam).
   ========================================================================== */
// Monta a barra de filtros (data, processo, máquina, turno e, em Registros, a busca).
// Estado do painel de filtros no celular (aberto ou recolhido). No computador fica sempre aberto.
let fbOpen = false;
function barHtml() {
  const n = ['d', 'p', 'm', 's', 'q'].filter(k => flt[k]).length;
  return `<div class="card bar${fbOpen ? ' open' : ''}"><button type="button" class="fb-toggle" data-act="ftoggle" aria-expanded="${fbOpen}"><span>Filtros</span>${n ? `<b class="fb-n">${n}</b>` : ''}<i aria-hidden="true">▾</i></button><div class="bar-in"><label>Data<input type="date" id="f_d" value="${flt.d}"></label><label>Processo<select id="f_p">${opt(Object.keys(MACH), flt.p, 'Todos os processos')}</select></label><label>Máquina<select id="f_m">${opt(
    MS.filter(x => !flt.p || x.p == flt.p).map(x => x.m),
    flt.m,
    'Todas as máquinas'
  )}</select></label><label>Turno<select id="f_s">${opt(SH, flt.s, 'Todos os turnos')}</select></label>${pg == 'rep' ? `<label class="grow">Buscar<input id="f_q" value="${esc(flt.q)}" placeholder="Operador ou ocorrência"></label>` : ''}<button class="navy" data-act="clear">Remover filtros</button></div></div>`;
}
// Redesenha a página inteira conforme a tela atual (variável pg, em state.js).
function draw() {
  // Item do menu que fica destacado (detalhe, formulário de edição e Insights contam como Painel do dia).
  const cur = pg == 'ins' || pg == 'det' || (pg == 'form' && edit) ? 'list' : pg;
  document.querySelectorAll('.rail [data-p]').forEach(b => b.classList.toggle('on', b.dataset.p == cur));
  const r = sel ? recs.find(x => x.id == sel) : null;
  // Títulos: grande (h1) e pequeno acima dele (tabt), de acordo com a tela.
  $('h1').textContent = {
    list: flt.p || 'Todos os processos',
    det: r ? (grp && grp.length > 1 ? r.shift + ' · ' + fmt(r.date) : r.mach) : '',
    form: edit ? 'Editar apontamento' : 'Novo apontamento',
    rep: 'Registros',
    ins: 'Insights',
    est: 'Estoque de tarugos',
    mem: 'Membros'
  }[pg];
  $('tabt').textContent = {
    list: 'Relatório de turno',
    det: grp && grp.length > 1 ? 'Apontamentos do turno' : 'Detalhe do apontamento',
    form: edit ? 'Editar relatório' : 'Apontar relatório',
    rep: 'Registros',
    ins: 'Dashboard',
    est: 'Atualizar estoque',
    mem: 'Administração'
  }[pg];
  // A barra de filtros só aparece no Painel, em Registros e em Insights.
  $('bar').innerHTML = pg == 'list' || pg == 'rep' || pg == 'ins' ? barHtml() : '';
  $('sendbtn').hidden = !canNew();
  $('membtn').hidden = role() != 'mestre';
  view();
  window.scrollTo(0, 0);
}
// Chama a função que desenha a tela atual. Cada uma está em js/views/.
function view() {
  ({list: vHome, det: vDet, form: vForm, rep: vReg, ins: vIns, est: vEst, mem: vMem})[pg]();
  decorar(); // ícones dos títulos e botões (também quando só a tela é redesenhada, como ao filtrar)
}
