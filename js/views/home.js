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
      const fut = libOf(ds, i) > new Date(),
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
  g += '</div>'; // fecha a grade (.gr); sem isso, o resto do painel ficava dentro do cartão da grade
  const rh = repHtml(); // vazio enquanto ninguém apontou no dia
  $('view').innerHTML =
    saudacao() +
    `<div class="card doc"><b>Formulário de gestão da qualidade</b> · FGQ-CBA-AL-FUN-0013 · Revisão ${revs.length ? revs[revs.length - 1].n + ' – ' + fmt(revs[revs.length - 1].data) + '/' + revs[revs.length - 1].data.slice(0, 4) : '–'} · Fundição Geral · Vigente</div>
 <div class="acts" style="margin:0 0 14px"><button class="pri" data-act="ins">Insights</button><button class="sec" data-act="pdf" type="button" title="Gera o PDF do relatório do dia, com o processo e a máquina escolhidos nos filtros">Exportar PDF</button></div>
 <div class="kpis"><div class="kp"><b>${done.length}</b><span>Realizados</span></div><div class="kp"><b>${pend.length}</b><span>Pendentes</span></div><div class="kp"><b>${alt.length}</b><span>Alterados</span></div><div class="kp"><b>${n1(avg)}${avg == null ? '' : '%'}</b><span>Ritmo médio</span></div></div>
 <h3>Turnos dos últimos 3 dias</h3><div class="card tw" style="padding:16px">${g}</div><div class="leg" style="margin:8px 0"><span class="chip g">Realizado</span><span class="chip al">Alterado</span><span class="chip pn">Pendente</span><span>Clique na data para ver o relatório do dia.</span></div>
 ${rh ? `<h3>Relatório do dia · ${fmt(rdt)}</h3>${rh}` : ''}${stkVisivel() ? stkHtml() : ''}
 ${revHtml()}`;
}

// Célula pendente: abre o formulário de novo apontamento; para quem só consulta (gestor, analista) é só um aviso, sem clique.
const celPend = (k, txt) =>
  canNew()
    ? `<button class="cell pend" data-act="new" data-k="${k}">${txt}</button>`
    : `<div class="cell pend">${txt}</div>`;

// Histórico de revisões do formulário: tabela e, para mestre e analista, o campo para incluir uma nova revisão.
function revHtml() {
  const L = revs
    .map(
      r =>
        `<tr><td>${r.n}</td><td>${fmt(r.data)}/${r.data.slice(0, 4)}</td><td>${esc(r.desc)}</td><td>${esc(r.resp)}</td></tr>`
    )
    .join('');
  const novo =
    ['mestre', 'analista'].includes(role())
      ? `<div class="revnew"><h3 class="stt">Incluir nova revisão</h3><div class="grid2"><label class="fl">Data <span class="req">*</span><input type="date" id="rv_data" value="${iso(day(0))}"></label><label class="fl">Responsável<input value="${esc(ME)}" disabled></label><label class="fl wide">Descrição da revisão <span class="req">*</span><textarea id="rv_desc" rows="3" maxlength="1000" placeholder="O que mudou nesta revisão do procedimento"></textarea></label></div><div class="acts"><button class="pri" data-act="addrev">Incluir revisão ${revs.length + 1}</button></div></div>`
      : '';
  return `<details class="card" style="margin-top:16px"><summary><b>Histórico de revisões</b></summary><div class="tw"><table><thead><tr><th>Revisão</th><th>Data</th><th>Descrição</th><th>Responsável</th></tr></thead><tbody>${L}</tbody></table></div>${novo}</details>`;
}
