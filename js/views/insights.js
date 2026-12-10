/* ==========================================================================
   views/insights.js — Insights (dashboard somente de visualização)
   Mostra os últimos 7 dias (terminando na data do filtro) e respeita os filtros
   de processo, máquina e turno. Contém: indicadores, gráficos de colunas
   Planejado x Realizado por turno (um por processo), barras de ritmo e as
   ocorrências recentes. Nada aqui altera dados.
   ========================================================================== */
function vIns() {
  // ---- Período e filtros ----
  const we = flt.d || iso(day(0)); // último dia do período
  const dts = Array.from({length: 7}, (_, i) => addDays(we, i - 6)); // os 7 dias
  const ms = scope(); // máquinas filtradas
  const sh = flt.s ? [flt.s] : SH; // turnos considerados
  // Média de uma lista de números (null se vazia).
  const avgOf = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  // Ritmo médio (%) dos registros que atendem a um critério (ex.: de uma máquina).
  const ritMedio = crit =>
    avgOf(
      R.filter(crit)
        .map(rv)
        .filter(v => v != null)
    );

  // ---- Registros do período ----
  const R = recs.filter(
    r => dts.includes(r.date) && ms.some(x => x.m == r.mach) && (!flt.s || r.shift == flt.s)
  );
  const rv = r => rit(r); // ritmo de um registro
  const rs = R.map(rv).filter(v => v != null); // lista de ritmos
  const avg = avgOf(rs); // ritmo médio geral
  const ok = rs.filter(v => v >= 100).length; // quantos turnos bateram a meta

  // ---- Indicadores ----
  // Turnos pendentes: turnos já encerrados, nas máquinas filtradas, sem registro.
  let pend = 0;
  dts.forEach(d =>
    sh.forEach(s => {
      const i = SH.indexOf(s);
      if (endOf(d, i) > new Date()) return; // turno ainda não terminou
      ms.forEach(x => {
        if (!recs.some(y => y.date == d && y.shift == s && y.mach == x.m)) pend++;
      });
    })
  );
  const alt = R.filter(r => r.hist.length).length; // registros alterados depois de enviados
  const lim = R.reduce((a, r) => a + (r.f0s == 'Não') + (r.f1s == 'Não'), 0); // limpezas de forno não realizadas
  const irr = R.reduce((a, r) => a + (r.fu == 'Irregular') + (r.em == 'Irregular'), 0); // fusão/empilhadeira irregulares
  // Cartão de indicador.
  const kp = (b, s) => `<div class="kp"><b>${b}</b><span>${s}</span></div>`;

  // ---- Gráfico de colunas: Planejado x Realizado por turno ----
  // Um gráfico por processo, pois as unidades são diferentes (Tarugo em cargas, os outros em toneladas).
  const mx = 120; // escala das barras de ritmo (120% = barra cheia)
  const rd = repDay(); // dia mostrado nos gráficos
  const pcol = p => {
    const u = p == T ? 'cargas' : 't'; // unidade
    const rr = SH.map(sn => R.filter(r => r.proc == p && r.date == rd && r.shift == sn)); // registros por turno
    const pl = rr.map(a => a.reduce((x, r) => x + plan(r), 0)); // planejado por turno
    const rl = rr.map(a => a.reduce((x, r) => x + bruta(r), 0)); // realizado por turno
    const W = 640; // largura do desenho (SVG)
    const H = 230; // altura do desenho
    const B = 28; // espaço embaixo para os nomes dos turnos
    const T0 = 24; // espaço em cima para os valores
    const M = Math.max(1, ...pl, ...rl); // maior valor (topo da escala)
    const y = v => T0 + (H - T0 - B) * (1 - v / M); // converte valor em posição vertical
    const bw = W / 3; // largura reservada a cada turno
    const lab = v => (p == T ? v : n1(v)); // texto acima da coluna

    // Para cada turno: coluna azul-escura (planejado), coluna azul-clara (realizado), valores e nome do turno.
    const colunas = SH.map((sn, i) => {
      const w = bw * 0.22; // largura de cada coluna
      const x = i * bw + bw / 2 - w - 4; // posição da coluna do planejado
      return (
        `<rect x="${x}" y="${y(pl[i])}" width="${w}" height="${y(0) - y(pl[i])}" fill="#17375e"/>` +
        `<rect x="${x + w + 8}" y="${y(rl[i])}" width="${w}" height="${y(0) - y(rl[i])}" fill="#4a90d9"/>` +
        `<text x="${x + w / 2}" y="${y(pl[i]) - 6}" text-anchor="middle" font-size="12" fill="var(--ink)">${lab(pl[i])}</text>` +
        `<text x="${x + w * 1.5 + 8}" y="${y(rl[i]) - 6}" text-anchor="middle" font-size="12" fill="var(--ink)">${lab(rl[i])}</text>` +
        `<text x="${i * bw + bw / 2}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--mut)">${sn}</text>`
      );
    }).join('');

    // Legenda: quadradinhos de cor + nome.
    const quad = cor =>
      `<i style="display:inline-block;width:10px;height:10px;margin-right:5px;background:${cor}"></i>`;
    const legenda = `<div class="leg"><span>${quad('#17375e')}Planejado</span><span>${quad('#4a90d9')}Realizado</span></div>`;

    return (
      `<div class="card" style="margin-top:14px"><div class="ch">Planejado vs Realizado · ${p} (${u}) · ${fmt(rd)}</div>` +
      `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Planejado vs realizado por turno, ${p}" style="width:100%;height:auto;max-width:100%">` +
      `<line x1="8" x2="${W - 8}" y1="${y(0)}" y2="${y(0)}" stroke="var(--line)"/>${colunas}</svg>${legenda}</div>`
    );
  };
  // Só desenha os processos que aparecem nos filtros.
  const cols = Object.keys(MACH)
    .filter(p => ms.some(x => x.p == p))
    .map(pcol)
    .join('');

  // ---- Barras de ritmo (máquina, turno e processo) ----
  // hb = uma barra horizontal: verde (gd) se ritmo >= 100%, vermelha (rd) se abaixo; marcador na meta de 100%.
  const hb = (l, v) =>
    v == null
      ? `<div class="br"><span>${l}</span><div class="tk"></div><b>–</b></div>`
      : bar(l, v, mx, v >= 100 ? 'gd' : 'rd', n1(v) + '%', (100 / mx) * 100);
  const byM = ms
    .map(x =>
      hb(
        x.m,
        ritMedio(r => r.mach == x.m)
      )
    )
    .join(''); // por máquina
  const byS = SH.map(s =>
    hb(
      s,
      ritMedio(r => r.shift == s)
    )
  ).join(''); // por turno
  const byP = Object.keys(MACH) // por processo
    .filter(p => ms.some(x => x.p == p))
    .map(p =>
      hb(
        p,
        ritMedio(r => r.proc == p)
      )
    )
    .join('');

  // ---- Ocorrências recentes (as 6 mais novas, ignorando "Sem ocorrências.") ----
  const oc = R.filter(r => r.ocpv && r.ocpv != 'Sem ocorrências.')
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)
    .map(
      r => `<tr><td>${fmt(r.date)}</td><td>${r.shift}</td><td>${esc(r.mach)}</td><td>${esc(r.ocpv)}</td></tr>`
    )
    .join('');

  // ---- Máquina com o menor ritmo médio (citada abaixo dos indicadores quando está abaixo da meta) ----
  const rank = ms
    .map(x => ({m: x.m, v: ritMedio(r => r.mach == x.m)}))
    .filter(x => x.v != null)
    .sort((a, b) => a.v - b.v)[0];

  // ---- Montagem da tela ----
  $('view').innerHTML =
    // Botão de voltar
    `<div class="acts" style="margin:0 0 14px"><button class="sec" data-act="back">← Voltar ao painel</button></div>
 <div class="kpis">${kp(avg == null ? '–' : n1(avg) + '%', 'Ritmo médio')}${kp(rs.length ? Math.round((ok / rs.length) * 100) + '%' : '–', 'Turnos com ritmo ≥ 100%')}${kp(pend, 'Turnos pendentes')}${kp(alt, 'Registros alterados')}${kp(lim, 'Limpezas não realizadas')}${kp(irr, 'Equipamentos irregulares')}</div>
 <p class="note">Período: ${fmt(dts[0])} a ${fmt(dts[6])}/${we.slice(0, 4)} · ${ms.length} máquina(s) · ${R.length} apontamentos. Ritmo = produção bruta ÷ planejada.${rank && rank.v < 100 ? ` Menor ritmo: <b>${esc(rank.m)}</b> (${n1(rank.v)}%).` : ''}</p>
 ${cols}
 <div class="grid2" style="margin-top:14px"><div class="card"><div class="ch">Ritmo por máquina</div>${byM}</div><div class="card"><div class="ch">Ritmo por turno</div>${byS}<div class="ch" style="margin-top:18px">Ritmo por processo</div>${byP}</div></div>
 <div class="card" style="margin-top:14px"><div class="ch">Ocorrências recentes</div>${oc ? `<div class="tw"><table><thead><tr><th>Data</th><th>Turno</th><th>Máquina</th><th>Ocorrência</th></tr></thead><tbody>${oc}</tbody></table></div>` : '<p class="note">Nenhuma ocorrência no período.</p>'}</div>`;
}
