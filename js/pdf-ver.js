/* ==========================================================================
   pdf-ver.js — PDF do Vergalhão (Properzi 3), no modelo do formulário FGQ-CBA-AL-VER-2289
   Página 1: indicadores de produção, detalhamento das cargas, pernas do RM, fornos e empilhadeira.
   Depois: ocorrências gerais do turno, acumulado do mês, histórico de revisões e assinaturas.
   Usado por exportarPdf() (pdf.js) quando o filtro é o processo Vergalhão ou a máquina Properzi 3.
   Inclui "Movimentações e status de rolos" (dia e acumulado do mês). Ainda não existem no sistema: produção de embalagem, entrega por turno e 5s da área.
   ========================================================================== */
// Dados do formulário do Vergalhão (código, área e histórico de revisões, como no modelo oficial).
const FORM_VER = {
  codigo: 'FGQ-CBA-AL-VER-2289',
  area: 'Fundição - Vergalhão',
  fase: 'Vigente',
  revs: [
    {n: '-', data: '2025-04-25', desc: 'Publicação inicial', resp: 'Felipe Fernandes de Oliveira'},
    {n: 1, data: '2026-07-30', desc: 'Formatação da norma padrão e postagem no Docnix; Inclusão de validação de dados e cálculo RM.', resp: 'Thais Luciane Vieira de Almeida'},
    {n: 2, data: '2026-12-01', desc: 'Adicionado indicadores e gráficos referente a embalagem; Alterações de cores; Indicadores mês.', resp: 'Thais Luciane Vieira de Almeida'}
  ]
};
// RM estimada (%), como no formulário: (produção bruta − soma das pernas do RM) ÷ produção bruta, nunca abaixo de 0.
const rmEst = (bruta, perdas) => (bruta > 0 ? Math.max(0, ((bruta - perdas) / bruta) * 100) : null);

// Gráfico de barras agrupadas em SVG. cats = nomes, series = [{cor, v: [...]}], dec = casas decimais dos rótulos.
function pvGrafico(cats, series, dec, alt) {
  const W = 300,
    H = alt || 120,
    base = H - 18,
    top = 16,
    mx = Math.max(1e-9, ...series.flatMap(s => s.v.map(x => x || 0))),
    gw = W / cats.length,
    bw = Math.min(16, (gw - 8) / series.length);
  let s = `<line x1="4" y1="${base}" x2="${W - 4}" y2="${base}" stroke="#bbb"/>`;
  cats.forEach((c, i) => {
    const x0 = gw * i + gw / 2 - (bw * series.length) / 2;
    series.forEach((se, j) => {
      if (se.v[i] == null) return;
      const v = se.v[i] || 0,
        h = ((base - top) * v) / mx,
        x = x0 + j * bw;
      s += `<rect x="${x}" y="${base - h}" width="${bw - 1}" height="${h}" fill="${se.cor}"/>`;
      s += `<text x="${x + (bw - 1) / 2}" y="${base - h - 3}" text-anchor="middle" font-size="7" font-weight="700" fill="#222">${n1(v, dec)}</text>`;
    });
    s += `<text x="${gw * i + gw / 2}" y="${base + 11}" text-anchor="middle" font-size="7" fill="#444">${c}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="pvg">${s}</svg>`;
}

// Bloco completo do Vergalhão para uma máquina e um dia.
function pdfVergalhao(d, m) {
  const col = SH.map(s => recs.find(r => r.date == d && r.shift == s && r.mach == m)),
    ver = (v, f) => v.map(f),
    P = col.map(r => (r ? plan(r) : 0)),
    B = col.map(r => (r ? bruta(r) : 0)),
    sp = P.reduce((a, b) => a + b, 0),
    sb = B.reduce((a, b) => a + b, 0),
    cor = (b, p) => (p > 0 ? (b / p >= 1 ? 'g' : 'r') : ''),
    rt = (b, p) => (p > 0 ? n1((b / p) * 100, 1) + '%' : ''),
    perdaTurno = col.map(r => (r ? PERNAS.reduce((a, [, k]) => a + (+r[k] || 0), 0) : 0)),
    rmDia = rmEst(sb, perdaTurno.reduce((a, b) => a + b, 0)),
    pct = v => (v == null ? '' : n1(v, 1) + '%'),
    rmPct = v => (v == null ? '' : n1(v, 1) + '%'),
    rv = FORM_VER.revs[FORM_VER.revs.length - 1];
  const dataBr = fmt(d) + '/' + d.slice(0, 4);

  // ---- Cabeçalho, data e título da seção ----
  let h =
    `<table class="ph pvh"><tr><td class="lg" rowspan="4"><img src="${pdfLogo()}" alt=""></td><td class="tt1">FORMULÁRIO DE GESTÃO DA QUALIDADE</td>` +
    `<td class="mk">Código:</td><td class="mv">${FORM_VER.codigo}</td></tr>` +
    `<tr><td class="tt2" rowspan="3">Título: <b>Relatório ${esc(m)}</b></td><td class="mk">Revisão:</td><td class="mv">${rv.n} - ${fmt(rv.data)}/${rv.data.slice(0, 4)}</td></tr>` +
    `<tr><td class="mk">Área:</td><td class="mv">${FORM_VER.area}</td></tr><tr><td class="mk">Fase:</td><td class="mv">${FORM_VER.fase}</td></tr></table>` +
    `<table class="pvdt"><tr><td class="dl">Data:</td><td class="dv">${dataBr}</td></tr></table>` +
    `<div class="pvb">Indicadores de produção/processo</div>`;

  // ---- Indicadores (esquerda) e detalhamento das cargas (direita) ----
  const ind =
    `<table class="pvt"><thead><tr><th>Indicador</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>Resumo diário</th></tr></thead><tbody>` +
    `<tr><td class="lb">Prod. Planejada (t)</td>${P.map((v, i) => `<td>${col[i] ? n1(v, 1) : ''}</td>`).join('')}<td class="rs">${n1(sp, 0)}</td></tr>` +
    `<tr><td class="lb">Prod. Bruta (t)</td>${B.map((v, i) => `<td>${col[i] ? n1(v, 1) : ''}</td>`).join('')}<td class="rs">${n1(sb, 0)}</td></tr>` +
    `<tr><td class="lb">Ritmo (%)</td>${P.map((p, i) => `<td class="${col[i] ? cor(B[i], p) : ''}">${col[i] ? rt(B[i], p) : ''}</td>`).join('')}<td class="rs ${cor(sb, sp)}">${rt(sb, sp)}</td></tr>` +
    `</tbody></table>` +
    `<div class="pvlg"><div class="lgt">Legendas</div><div class="lgr"><span class="g">Igual/Acima de 100% : Executou mais que o planejado</span><span class="r">Abaixo de 100% : Executou abaixo do planejado</span></div></div>` +
    `<div class="pvbox">${pvGrafico([...SH, 'Resumo diário'], [{cor: '#000099', v: [...P, sp]}, {cor: '#8739c1', v: [...B, sb]}], 0)}</div>`;
  const nc = Math.max(3, ...col.map(r => (r ? cvArr(r).length : 0)));
  const campos = [['Liga', 'liga'], ['Resistência', 'resistencia'], ['Corrida', 'corrida'], ['Rolos', 'rolos']];
  let cg = `<table class="pvt pvc"><thead><tr><th colspan="3">Detalhamento de produção</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>RM estimada dia</th></tr></thead><tbody>`;
  for (let i = 0; i < nc; i++)
    campos.forEach(([rot, k], j) => {
      cg +=
        `<tr>${i == 0 && j == 0 ? `<td class="cv" rowspan="${nc * 4}"><span>Cargas</span></td>` : ''}` +
        `${j == 0 ? `<td class="cn" rowspan="4">${i + 1}</td>` : ''}<td class="cl">${rot}</td>` +
        col.map(r => `<td class="dot">${r && cvArr(r)[i] && cvArr(r)[i][k] != null ? esc(cvArr(r)[i][k]) : ''}</td>`).join('') +
        `${i == 0 && j == 0 ? `<td class="rmv" rowspan="${nc * 4 + 1}">${rmPct(rmDia)}</td>` : ''}</tr>`;
    });
  cg += `<tr class="sq"><td colspan="3" class="cl"><i>Σ Quantidade (t)</i></td>${B.map((v, i) => `<td><b><i>${col[i] ? n1(v, 0) : 0}</i></b></td>`).join('')}</tr></tbody></table>`;
  h += `<div class="pvrow"><div class="pvl">${ind}</div><div class="pvr">${cg}</div></div>`;

  // ---- Pernas do RM ----
  const tot = PERNAS.map(([, k]) => col.reduce((a, r) => a + (r ? +r[k] || 0 : 0), 0));
  h +=
    `<div class="pvb">Pernas do RM</div><table class="pvt pvp"><thead><tr><th>Turno</th>${PERNAS.map(([n]) => `<th>${n}</th>`).join('')}</tr></thead><tbody>` +
    SH.map((s, i) => `<tr><td class="lb">${s}</td>${PERNAS.map(([, k]) => `<td class="dot">${col[i] && col[i][k] !== '' && col[i][k] != null ? n1(+col[i][k], 2) : ''}</td>`).join('')}</tr>`).join('') +
    `<tr><td class="lb">Σ Resumo</td>${tot.map(v => `<td class="rs">${n1(v, 2)}</td>`).join('')}</tr></tbody></table>` +
    `<div class="pvbox pvbig"><div class="pvct">Pernas do RM</div>${pvGrafico([...PERNAS.map(([n]) => n), 'Prod. Bruta'], [{cor: '#000099', v: [...tot, null]}, {cor: '#8739c1', v: [...PERNAS.map(() => null), sb]}], 2, 110)}</div>`;

  // ---- Fornos e empilhadeira ----
  const fo = fornos(m);
  h +=
    `<div class="pvb">Fornos</div><table class="pvt pvf"><thead><tr><th>Turno</th><th>Forno</th><th>Limpeza realizada?</th><th>Qnt.</th><th>Obs. <b class="am">(obrigatório caso não realizado)</b></th></tr></thead><tbody>` +
    SH.map((s, i) =>
      fo.map((f, j) => `<tr>${j == 0 ? `<td class="turno" rowspan="${fo.length}">${s}</td>` : ''}<td class="pu">${f.replace('FB ', '')}</td><td class="${col[i] && col[i]['f' + j + 's'] == 'Sim' ? 'ok' : ''}">${col[i] ? esc(col[i]['f' + j + 's'] || '') : ''}</td><td>${col[i] ? esc(col[i]['f' + j + 'q'] ?? '') : ''}</td><td class="ob">${col[i] ? esc(col[i]['f' + j + 'o'] || '') : ''}</td></tr>`).join('')
    ).join('') +
    `</tbody></table><div class="pvb">Empilhadeira</div><table class="pvt pve"><thead><tr><th>Turno</th><th>Situação</th><th>Obs. <b class="am">(obrigatório caso irregular)</b></th></tr></thead><tbody>` +
    SH.map((s, i) => `<tr><td class="pu">${s}</td><td class="${col[i] && col[i].em == 'Conforme' ? 'ok' : ''}">${col[i] ? esc(col[i].em || '') : ''}</td><td class="ob">${col[i] ? esc(col[i].emo || '') : ''}</td></tr>`).join('') +
    `</tbody></table>`;

  // ---- Movimentações e status de rolos (dia) ----
  h +=
    `<div class="pvb">Movimentações e status de rolos</div><table class="pvt pvm"><thead><tr><th>Atividade</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>Resumo diário</th></tr></thead><tbody>` +
    ROLOS.map(([n, k]) => {
      const v = col.map(r => (r && r[k] !== '' && r[k] != null ? +r[k] : null));
      return `<tr><td class="lb">${n}</td>${v.map(x => `<td>${x == null ? '' : n1(x, 0)}</td>`).join('')}<td class="rs">${n1(v.reduce((a, x) => a + (x || 0), 0), 0)}</td></tr>`;
    }).join('') +
    `</tbody></table>`;

  // ---- Ocorrências gerais do turno ----
  h += `<div class="pvoc"><div class="pvb rox">Ocorrências gerais do turno</div>` +
    SH.map((s, i) => `<div class="pvocs">${s}</div><div class="pvoct">${col[i] && col[i].ocpv ? `<b>${esc(col[i].op)}:</b> ${esc(col[i].ocpv)}` : ''}</div>`).join('') + `</div>`;

  // ---- Acumulado do mês (até o dia do relatório) ----
  const mes = recs.filter(r => r.mach == m && r.date.slice(0, 7) == d.slice(0, 7) && r.date <= d),
    soma = (s, f) => mes.filter(r => r.shift == s).reduce((a, r) => a + f(r), 0),
    MP = SH.map(s => soma(s, plan)),
    MB = SH.map(s => soma(s, bruta)),
    mp = MP.reduce((a, b) => a + b, 0),
    mb = MB.reduce((a, b) => a + b, 0),
    MPe = PERNAS.map(([, k]) => SH.map(s => soma(s, r => +r[k] || 0))),
    perdasMes = MPe.flat().reduce((a, b) => a + b, 0);
  h +=
    `<div class="pvb pvq">Dashboard geral: acumulado do mês</div><p class="pvnt">*Dados do início do mês atual até a data deste relatório. Podem variar conforme lançamentos realizados; para dados mais assertivos, consultar a Engenharia de Produção e de Processos.</p>` +
    `<div class="pvrow"><div class="pvl"><div class="pvsb">Produção acumulada</div><table class="pvt"><thead><tr><th>Indicador</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>Resumo</th></tr></thead><tbody>` +
    `<tr><td class="lb">Prod. Planejada (t)</td>${MP.map(v => `<td>${n1(v, 0)}</td>`).join('')}<td class="rs">${n1(mp, 0)}</td></tr>` +
    `<tr><td class="lb">Prod. Bruta (t)</td>${MB.map(v => `<td>${n1(v, 0)}</td>`).join('')}<td class="rs">${n1(mb, 0)}</td></tr>` +
    `<tr><td class="lb">Ritmo (%)</td>${MP.map((p, i) => `<td class="${cor(MB[i], p)}">${rt(MB[i], p)}</td>`).join('')}<td class="rs ${cor(mb, mp)}">${rt(mb, mp)}</td></tr></tbody></table>` +
    `<div class="pvbox">${pvGrafico([...SH, 'Resumo'], [{cor: '#000099', v: [...MP, mp]}, {cor: '#8739c1', v: [...MB, mb]}], 0)}</div></div>` +
    `<div class="pvr"><div class="pvsb">Pernas do RM (acumulado)</div><table class="pvt"><thead><tr><th>Indicador</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>Total</th></tr></thead><tbody>` +
    PERNAS.map(([n], i) => `<tr><td class="lb">${n}</td>${MPe[i].map(v => `<td>${n1(v, 2)}</td>`).join('')}<td class="rs">${n1(MPe[i].reduce((a, b) => a + b, 0), 2)}</td></tr>`).join('') +
    `</tbody></table><div class="pvrmm"><b>RM estimada do mês</b><span>${rmPct(rmEst(mb, perdasMes))}</span></div></div></div>` +
    `<div class="pvrow"><div class="pvr"><div class="pvsb">Movimentações e status de rolos (acumulado)</div><table class="pvt"><thead><tr><th>Atividade</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>Total</th></tr></thead><tbody>` +
    ROLOS.map(([n, k]) => {
      const v = SH.map(s => soma(s, r => +r[k] || 0));
      return `<tr><td class="lb">${n}</td>${v.map(x => `<td>${n1(x, 0)}</td>`).join('')}<td class="rs">${n1(v.reduce((a, b) => a + b, 0), 0)}</td></tr>`;
    }).join('') +
    `</tbody></table></div></div>`;

  // ---- Histórico de revisões e assinaturas ----
  h +=
    `<table class="pvt pvrv"><thead><tr><th>Data</th><th>Revisão</th><th>Histórico de revisões - Descrição</th><th>Responsável</th></tr></thead><tbody>` +
    FORM_VER.revs.map(r => `<tr><td>${fmt(r.data)}/${r.data.slice(0, 4)}</td><td>${r.n}</td><td>${esc(r.desc)}</td><td>${esc(r.resp)}</td></tr>`).join('') +
    `</tbody></table><table class="pvt pvas"><tr><td>Elaborador:<br>&nbsp;</td><td>Verificador:<br>&nbsp;</td><td>Aprovador:<br>&nbsp;</td></tr></table>`;
  return `<section class="pp pv">${h}</section>`;
}
