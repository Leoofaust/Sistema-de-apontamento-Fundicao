/* ==========================================================================
   router.js — Barra de filtros, desenho da página e troca de telas
   draw() redesenha o cabeçalho, a barra de filtros e a tela atual.
   view() só redesenha a tela (usado quando os filtros mudam).
   ========================================================================== */
// Monta a barra de filtros (data, processo, máquina, turno e, em Registros, a busca).
function barHtml() {
  return `<div class="card bar"><label>Data<input type="date" id="f_d" value="${flt.d}"></label><label>Processo<select id="f_p">${opt(Object.keys(MACH), flt.p, 'Todos os processos')}</select></label><label>Máquina<select id="f_m">${opt(
    MS.filter(x => !flt.p || x.p == flt.p).map(x => x.m),
    flt.m,
    'Todas as máquinas'
  )}</select></label><label>Turno<select id="f_s">${opt(SH, flt.s, 'Todos os turnos')}</select></label>${pg == 'rep' ? `<label class="grow">Buscar<input id="f_q" value="${esc(flt.q)}" placeholder="Operador ou ocorrência"></label>` : ''}<button class="navy" data-act="clear">Remover filtros</button>${pg == 'list' ? `<button class="pri" data-act="pdf" type="button" title="Gera o PDF do relatório do dia, com o processo e a máquina escolhidos">Exportar PDF</button>` : ''}</div>`;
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
    form: edit ? 'Editar relatório' : 'Enviar relatório',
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
}
