/* ==========================================================================
   router.js — Barra de filtros, desenho da página e troca de telas
   draw() redesenha o cabeçalho, a barra de filtros e a tela atual.
   view() só redesenha a tela (usado quando os filtros mudam).
   ========================================================================== */
// Estado do painel de filtros no celular (aberto ou recolhido). No computador fica sempre aberto.
let fbOpen = false;
// Monta a barra de filtros: data (atalhos e setas), processo e turno em botões, máquina e, em Registros, a busca.
function barHtml() {
  const hoje = iso(day(0)),
    ontem = iso(day(1)),
    seg = (k, lista, todos) =>
      `<div class="seg" role="group">${[['', todos], ...lista.map(v => [v, v])]
        .map(([v, t]) => `<button type="button" data-act="fset" data-k="${k}" data-v="${esc(v)}" class="${flt[k] == v ? 'on' : ''}" aria-pressed="${flt[k] == v}">${esc(t)}</button>`)
        .join('')}</div>`,
    maq = MS.filter(x => !flt.p || x.p == flt.p).map(x => x.m),
    ativos = [
      flt.d && ['d', 'Data', fmt(flt.d) + '/' + flt.d.slice(0, 4)],
      flt.p && ['p', 'Processo', flt.p],
      flt.m && ['m', 'Máquina', flt.m],
      flt.s && ['s', 'Turno', flt.s],
      flt.q && ['q', 'Busca', flt.q]
    ].filter(Boolean);
  return (
    `<div class="card fbar${fbOpen ? ' open' : ''}">` +
    `<button type="button" class="fb-toggle" data-act="ftoggle" aria-expanded="${fbOpen}"><span>Filtros</span>${ativos.length ? `<b class="fb-n">${ativos.length}</b>` : ''}<i aria-hidden="true">▾</i></button>` +
    `<div class="fb-body">` +
    `<div class="fb-g"><span class="fb-l">Data</span><div class="dt"><button type="button" data-act="dstep" data-n="-1" aria-label="Dia anterior">‹</button><input type="date" id="f_d" value="${flt.d}" aria-label="Data"><button type="button" data-act="dstep" data-n="1" aria-label="Próximo dia">›</button></div>` +
    `<div class="seg"><button type="button" data-act="fset" data-k="d" data-v="${hoje}" class="${flt.d == hoje ? 'on' : ''}">Hoje</button><button type="button" data-act="fset" data-k="d" data-v="${ontem}" class="${flt.d == ontem ? 'on' : ''}">Ontem</button></div></div>` +
    `<div class="fb-g"><span class="fb-l">Processo</span>${seg('p', Object.keys(MACH), 'Todos')}</div>` +
    `<div class="fb-g"><span class="fb-l">Máquina</span><select id="f_m" aria-label="Máquina">${opt(maq, flt.m, 'Todas as máquinas')}</select></div>` +
    `<div class="fb-g"><span class="fb-l">Turno</span>${seg('s', SH, 'Todos')}</div>` +
    (pg == 'rep' ? `<div class="fb-g grow"><span class="fb-l">Buscar</span><input id="f_q" value="${esc(flt.q)}" placeholder="Operador ou ocorrência" aria-label="Buscar"></div>` : '') +
    `</div>` +
    (ativos.length
      ? `<div class="fb-sum"><span>Filtrando por</span>${ativos.map(([k, n, v]) => `<button type="button" class="fchip" data-act="fclr" data-k="${k}" title="Remover ${n}">${n}: <b>${esc(v)}</b> <i aria-hidden="true">×</i></button>`).join('')}<button type="button" class="navy" data-act="clear">Limpar tudo</button></div>`
      : '') +
    `</div>`
  );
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
