/* ==========================================================================
   views/home.js — Painel do dia
   Tela inicial: botão Insights, indicadores, grade de turnos dos últimos 3 dias,
   Relatório do dia, estoque de tarugos (só Tarugo) e histórico de revisões do formulário.
   ========================================================================== */
// Desenha o Painel do dia.
function vHome() {
  // we = último dia da janela; dts = os 3 dias terminando nele; rdt = dia do relatório.
  const we = flt.d || iso(day(0)),
    dts = [2, 1, 0].map(n => addDays(we, -n)),
    rdt = repDay(),
    sq = flt.q;
  // A busca por texto não vale no Painel: limpa temporariamente para os indicadores.
  flt.q = '';
  const R = rows(dts);
  flt.q = sq;
  // Indicadores: done = realizados, pend = pendentes, alt = alterados, avg = ritmo médio.
  const done = R.filter(x => x.r),
    pend = R.filter(x => !x.r),
    alt = done.filter(x => x.r.hist.length),
    rs = done.map(x => rit(x.r)).filter(v => v != null),
    avg = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : null,
    ms = scope();
  // Grade de turnos: uma coluna por dia (clicar na data escolhe o relatório do dia)
  // e uma linha por turno. Cada célula resume todas as máquinas filtradas.
  let g =
    '<div class="gr"><div></div>' +
    dts
      .map(ds => {
        return `<button class="gh ${ds == rdt ? 'on' : ''}" data-act="rd" data-d="${ds}">${fmt(ds)}</button>`;
      })
      .join('');
  SH.forEach((s, i) => {
    // Filtro de turno: mostra só a linha do turno escolhido.
    if (flt.s && flt.s != s) return;
    g += `<div class="gl">${s}</div>`;
    dts.forEach(ds => {
      // fut = turno ainda não terminou; L = máquinas do filtro com seu registro (ou nada);
      // got = com registro; miss = sem registro; al = algum registro foi alterado.
      const fut = endOf(ds, i) > new Date(),
        L = ms.map(x => ({x, r: recs.find(y => y.date == ds && y.shift == s && y.mach == x.m)})),
        got = L.filter(c => c.r),
        miss = L.filter(c => !c.r),
        al = got.some(c => c.r.hist.length);
      // Célula: sem registros -> futuro (–) ou Pendente; parcial -> "x/y"; completo -> Realizado/Alterado.
      g += !got.length
        ? fut
          ? '<div class="cell fut">–</div>'
          : celPend(`${ds}|${s}|${miss[0].x.m}`, 'Pendente')
        : miss.length && !fut
          ? celPend(`${ds}|${s}|${miss[0].x.m}`, `${got.length}/${L.length}`)
          : `<button class="cell ${al ? 'alt' : 'ok'}" data-act="open" data-id="${got[0].r.id}" data-ids="${got.map(c => c.r.id).join(',')}">${al ? 'Alterado' : 'Realizado'}</button>`;
    });
  });
  $('view').innerHTML =
    `<div class="card doc"><b>Formulário de gestão da qualidade</b> · FGQ-CBA-AL-FUN-0013 · Revisão 1 – 01/10/2026 · Fundição Geral · Vigente</div>
 <div class="acts" style="margin:0 0 14px"><button class="pri" data-act="ins">Insights</button></div>
 <div class="kpis"><div class="kp"><b>${done.length}</b><span>Realizados</span></div><div class="kp"><b>${pend.length}</b><span>Pendentes</span></div><div class="kp"><b>${alt.length}</b><span>Alterados</span></div><div class="kp"><b>${n1(avg)}${avg == null ? '' : '%'}</b><span>Ritmo médio</span></div></div>
 <h3>Turnos dos últimos 3 dias</h3><div class="card tw" style="padding:16px">${g}</div><div class="leg" style="margin:8px 0"><span class="chip g">Realizado</span><span class="chip al">Alterado</span><span class="chip pn">Pendente</span><span>Clique na data para ver o relatório do dia.</span></div>
 <h3>Relatório do dia · ${fmt(rdt)}</h3>${repHtml()}${stkVisivel() ? stkHtml() : ''}
 <details class="card" style="margin-top:16px"><summary><b>Histórico de revisões</b></summary><div class="tw"><table><thead><tr><th>Revisão</th><th>Data</th><th>Descrição</th><th>Responsável</th></tr></thead><tbody><tr><td>1</td><td>25/04/2025</td><td>Publicação inicial</td><td>Nayara Gabrielli Borges de Alcantara</td></tr><tr><td>2</td><td>14/07/2026</td><td>Formatação da norma padrão CBA; inclusão de validação de dados; inclusão de identificação de cargas PV7.</td><td>Thais Luciane Vieira de Almeida</td></tr></tbody></table></div></details>`;
}

// Célula pendente: abre o formulário de novo apontamento; para quem só consulta (gestor, analista) é só um aviso, sem clique.
const celPend = (k, txt) =>
  canNew()
    ? `<button class="cell pend" data-act="new" data-k="${k}">${txt}</button>`
    : `<div class="cell pend">${txt}</div>`;
