/* ==========================================================================
   views/records.js — Tela Registros
   Lista de apontamentos (e de turnos pendentes) com indicadores e tabela.
   O operador vê só o histórico do que ele apontou (sem pendentes); mestre e gestor veem todos, com pendentes.
   ========================================================================== */
// Monta a lista de linhas (apontamentos e pendências) respeitando os filtros.
//   dl = lista de datas; sem ela usa a data do filtro ou os últimos 3 dias.
// Cada linha: {r: registro (ausente se pendente), date, shift, mach, op}.
function rows(dl) {
  const out = [],
    now = new Date(),
    ms = scope(),
    ds = dl || (flt.d ? [flt.d] : [2, 1, 0].map(n => iso(day(n))));
  ds.slice()
    .sort()
    .reverse()
    .forEach(d => {
      for (let s = 2; s >= 0; s--) {
        // Filtro de turno.
        if (flt.s && flt.s != SH[s]) continue;
        ms.forEach(x => {
          // Procura o registro daquele dia/turno/máquina.
          const r = recs.find(y => y.date == d && y.shift == SH[s] && y.mach == x.m);
          // Com registro: aplica a busca por texto (operador ou ocorrência).
          // Sem registro: vira "pendente" se o turno já terminou e não há busca ativa.
          if (r) {
            if (!flt.q || (r.op + ' ' + r.ocpv).toLowerCase().includes(flt.q.toLowerCase()))
              out.push({r, date: d, shift: SH[s], mach: x.m, op: r.op});
          } else if (!flt.q && endOf(d, s) <= now) out.push({date: d, shift: SH[s], mach: x.m, op: ''});
        });
      }
    });
  return out;
}
// Desenha a tela Registros: indicadores (realizados, pendentes, alterados, ritmo médio) e a tabela.
function vReg() {
  // own = operador logado: só enxerga os próprios apontamentos.
  // Operador: histórico só com o que ele apontou (sem pendências), de todas as datas quando não há filtro de data.
  const own = role() == 'op',
    R = own
      ? rows(flt.d ? [flt.d] : [...new Set(recs.filter(isMine).map(x => x.date))]).filter(
          x => x.r && isMine(x.r)
        )
      : rows(),
    done = R.filter(x => x.r),
    pend = R.filter(x => !x.r),
    alt = done.filter(x => x.r.hist.length),
    rs = done.map(x => rit(x.r)).filter(v => v != null),
    avg = rs.length ? rs.reduce((a, b) => a + b, 0) / rs.length : null;
  $('view').innerHTML =
    `${own ? '<p class="note" style="margin:0 0 12px">Histórico dos seus apontamentos (' + ME + ').</p>' : ''}<div class="kpis"><div class="kp"><b>${done.length}</b><span>Realizados</span></div>${own ? '' : `<div class="kp"><b>${pend.length}</b><span>Pendentes</span></div>`}<div class="kp"><b>${alt.length}</b><span>Alterados</span></div><div class="kp"><b>${n1(avg)}${avg == null ? '' : '%'}</b><span>Ritmo médio</span></div></div>
 <div class="card tw"><table class="reg"><thead><tr><th>Data</th><th>Turno</th><th>Máquina</th><th>Operador</th><th>Ritmo</th><th>Situação</th></tr></thead><tbody>${R.length ? R.map(x => (x.r ? `<tr tabindex="0" data-act="open" data-id="${x.r.id}"><td>${fmt(x.date)}</td><td>${x.shift}</td><td>${x.mach}</td><td>${x.op}</td><td>${rchip(rit(x.r))}</td><td><span class="chip ${x.r.hist.length ? 'al' : 'g'}">${x.r.hist.length ? 'Alterado' : 'Realizado'}</span></td></tr>` : `<tr class="pd" ${canNew() ? `tabindex="0" data-act="new" data-k="${x.date}|${x.shift}|${x.mach}"` : ''}><td>${fmt(x.date)}</td><td>${x.shift}</td><td>${x.mach}</td><td>–</td><td>–</td><td><span class="chip pn">Pendente</span></td></tr>`)).join('') : '<tr><td colspan="6" class="emp">Nenhum apontamento encontrado. Ajuste os filtros.</td></tr>'}</tbody></table></div>`;
}
