/* ==========================================================================
   pdf.js — Exportar PDF do relatório do dia
   Monta o relatório no padrão do formulário FGQ-CBA-AL-FUN-0013 (A4, duas máquinas
   por página, tabelas, gráficos de barras e ocorrências) e abre a impressão do
   navegador, onde se escolhe "Salvar como PDF". Nada é enviado para fora.
   O PDF respeita os filtros de processo e máquina escolhidos na tela.
   ========================================================================== */
// Gráfico de barras (planejado x bruto por turno) em SVG, com os valores sobre as barras.
function pdfGrafico(P, B, n) {
  const W = 300,
    H = 120,
    base = 90,
    top = 16,
    mx = Math.max(1, ...P, ...B),
    bw = 26,
    gap = (W - 3 * bw * 2) / 4;
  let s = '';
  SH.forEach((sh, i) => {
    const x0 = gap + i * (bw * 2 + gap);
    [[P[i], '#17375e'], [B[i], '#4f90d9']].forEach(([v, cor], j) => {
      const h = ((base - top) * v) / mx,
        x = x0 + j * bw;
      s += `<rect x="${x}" y="${base - h}" width="${bw - 2}" height="${h}" fill="${cor}"/>`;
      s += `<text x="${x + (bw - 2) / 2}" y="${base - h - 3}" text-anchor="middle" font-size="9" fill="#222">${n1(v, n)}</text>`;
    });
    s += `<text x="${x0 + bw}" y="${base + 12}" text-anchor="middle" font-size="9" fill="#444">${sh}</text>`;
  });
  s += `<line x1="0" y1="${base}" x2="${W}" y2="${base}" stroke="#bbb"/>`;
  s +=
    `<rect x="${W / 2 - 78}" y="${H - 9}" width="7" height="7" fill="#17375e"/><text x="${W / 2 - 68}" y="${H - 2.5}" font-size="8" fill="#333">Planejado</text>` +
    `<rect x="${W / 2 + 6}" y="${H - 9}" width="7" height="7" fill="#4f90d9"/><text x="${W / 2 + 16}" y="${H - 2.5}" font-size="8" fill="#333">Bruto</text>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="pg">${s}</svg>`;
}

// Linhas de detalhe da máquina (cargas, ligas, pernas, fornos, empilhadeira), uma coluna por turno.
function pdfDetalhe(x, col) {
  const row = (rot, fn) =>
    `<tr><td class="lb">${esc(rot)}</td>${col.map(r => `<td>${r ? esc(fn(r) ?? '') : ''}</td>`).join('')}<td></td></tr>`;
  let det = '';
  if (x.p == T) {
    const nc = Math.max(1, ...col.map(r => (r ? ctArr(r).length : 0)));
    det = Array.from({length: nc}, (_, i) => row('Carga ' + (i + 1), r => (ctArr(r)[i] ? ctTxt(ctArr(r)[i]) : ''))).join('');
  }
  if (x.p == LI) {
    const nomes = [...new Set(col.flatMap(r => (r ? lgArr(r).map(a => a.liga) : [])))];
    det =
      (nomes.length ? nomes : ['Ligas']).map(nome => row(nome + ' (t)', r => (lgArr(r).find(a => a.liga == nome) || {}).t)).join('') +
      row('Concessões (t)', r => r.lc);
  }
  if (x.p == V) {
    const nc = Math.max(1, ...col.map(r => (r ? cvArr(r).length : 0)));
    det =
      Array.from({length: nc}, (_, i) => row('Carga ' + (i + 1), r => (cvArr(r)[i] ? cvTxt(cvArr(r)[i]) : ''))).join('') +
      PERNAS.map(([nome, k]) => row(nome + ' (t)', r => r[k])).join('') +
      row('Rolos para embalagem', r => r.rol_emb) +
      row('Rolos para resfriamento', r => r.rol_res);
  }
  fornos(x.m).forEach((forno, i) => {
    det += row('Limpeza ' + forno, r => (r['f' + i + 's'] || '') + (r['f' + i + 'q'] ? ' (' + r['f' + i + 'q'] + ')' : '') + (r['f' + i + 'o'] ? ' · ' + r['f' + i + 'o'] : ''));
  });
  det += row('Empilhadeira', r => (r.em || '') + (r.emo ? ' · ' + r.emo : ''));
  return det;
}

// Bloco de uma máquina: título, tabela de turnos, gráfico, detalhes e ocorrências.
function pdfMaquina(x, d) {
  const col = SH.map(s => recs.find(r => r.date == d && r.shift == s && r.mach == x.m)),
    Tr = x.p == T,
    n = Tr ? 0 : 1,
    P = col.map(r => (r ? plan(r) : 0)),
    B = col.map(r => (r ? bruta(r) : 0)),
    sp = P.reduce((a, b) => a + b, 0),
    sb = B.reduce((a, b) => a + b, 0),
    cl = (b, p) => (p > 0 ? (b / p >= 1 ? 'g' : 'r') : ''),
    rt = (b, p) => (p > 0 ? n1((b / p) * 100, 1) + '%' : '–');
  const ritmo = P.map((p, i) => `<td class="${col[i] ? cl(B[i], p) : ''}">${col[i] ? rt(B[i], p) : ''}</td>`).join('');
  const oc = col
    .map((r, i) => `<tr><td class="sh">${SH[i]}</td><td class="oc">${r && r.ocpv ? `<b>${esc(r.op)}:</b> ${esc(r.ocpv)}` : ''}</td></tr>`)
    .join('');
  return (
    `<div class="pm"><div class="pt">${esc(x.m)} · ${esc(x.p)}</div>` +
    `<table class="pr"><colgroup><col style="width:31%"><col><col><col><col></colgroup><thead><tr><th class="lb">Turno</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>Resumo diário</th></tr></thead><tbody>` +
    `<tr><td class="lb">${Tr ? 'Carga planejada' : 'Produção planejada (t)'}</td>${P.map((v, i) => `<td>${col[i] ? n1(v, n) : ''}</td>`).join('')}<td class="s">${n1(sp, n)}</td></tr>` +
    `<tr><td class="lb">${Tr ? 'Carga bruta' : 'Produção bruta (t)'}</td>${B.map((v, i) => `<td>${col[i] ? n1(v, n) : ''}</td>`).join('')}<td class="s">${n1(sb, n)}</td></tr>` +
    `<tr><td class="lb">Média ritmo (%)</td>${ritmo}<td class="s ${cl(sb, sp)}">${rt(sb, sp)}</td></tr>` +
    `</tbody></table>` +
    pdfGrafico(P, B, n) +
    `<table class="pr det"><colgroup><col style="width:31%"><col><col><col><col></colgroup><thead><tr><th class="lb">Detalhes</th>${SH.map(s => `<th>${s}</th>`).join('')}<th></th></tr></thead><tbody>${pdfDetalhe(x, col)}</tbody></table>` +
    `<div class="pt2">Ocorrências</div><table class="pr oct"><tbody>${oc}</tbody></table></div>`
  );
}

// Logo já carregada na página (funciona também na versão de arquivo único).
const pdfLogo = () => ((document.querySelector('img[src*="logo"],img[src^="data:image/png"]') || {}).src || 'img/logo.png');

// Cabeçalho de cada página, no padrão do formulário.
function pdfCabecalho(d, ms) {
  // Título: mostra o que foi filtrado (uma máquina, um processo ou tudo).
  const alvo = flt.m ? flt.m : flt.p ? flt.p : 'Upstream',
    rv = revs.length ? revs[revs.length - 1] : null;
  return (
    `<table class="ph"><tr><td class="lg" rowspan="2"><img src="${pdfLogo()}" alt=""></td>` +
    `<td class="tt" rowspan="2"><b>FORMULÁRIO DE GESTÃO DA QUALIDADE</b><br>Título: <b>Relatório Fundição · ${esc(alvo)}</b></td>` +
    `<td class="mt"><span>Código:</span> FGQ-CBA-AL-FUN-0013<br><span>Revisão:</span> ${rv ? rv.n + ' - ' + fmt(rv.data) + '/' + rv.data.slice(0, 4) : '–'}<br><span>Área:</span> Fundição Geral<br><span>Fase:</span> Vigente</td></tr></table>` +
    `<div class="pd"><b>Data:</b> ${fmt(d)}/${d.slice(0, 4)}</div>`
  );
}

// Rodapé do último relatório: legenda, histórico de revisões e assinaturas.
function pdfRodape() {
  const rv = revs
    .map(r => `<tr><td>${fmt(r.data)}/${r.data.slice(0, 4)}</td><td>${r.n}</td><td class="lb">${esc(r.desc || '')}</td><td>${esc(r.resp || '')}</td></tr>`)
    .join('');
  return (
    `<div class="leg2"><b>Ritmo</b> = bruta ÷ planejada · <span class="g">Igual ou acima de 100%: executou mais que o planejado</span> · <span class="r">Abaixo de 100%: executou abaixo do planejado</span></div>` +
    `<table class="pr rv"><thead><tr><th>Data</th><th>Revisão</th><th>Histórico de revisões - Descrição</th><th>Responsável</th></tr></thead><tbody>${rv}</tbody></table>` +
    `<table class="pr as"><tr><td>Elaborador:<br>&nbsp;</td><td>Verificador:<br>&nbsp;</td><td>Aprovador:<br>&nbsp;</td></tr></table>`
  );
}

// Monta as páginas (duas máquinas por página) e abre a impressão.
function exportarPdf() {
  const d = repDay(),
    ms = scope(), // só o processo e a máquina escolhidos nos filtros
    pgs = [];
  if (!ms.length) return toast('Nenhuma máquina para exportar.');
  for (let i = 0; i < ms.length; i += 2) pgs.push(ms.slice(i, i + 2));
  // Vergalhão (processo ou Properzi 3): usa o modelo próprio do formulário do Vergalhão (pdf-ver.js).
  const soVer = ms.every(x => x.p == V);
  const html = soVer
    ? ms.map(x => pdfVergalhao(d, x.m)).join('')
    : pgs
        .map(
          (g, i) =>
            `<section class="pp">${pdfCabecalho(d, ms)}<div class="pc">${g.map(x => pdfMaquina(x, d)).join('')}</div>${i == pgs.length - 1 ? pdfRodape() : ''}</section>`
        )
        .join('');
  const raiz = document.createElement('div');
  raiz.id = 'pdf-root';
  raiz.innerHTML = html;
  document.body.appendChild(raiz);
  const limpa = () => {
    raiz.remove();
    document.body.classList.remove('printing');
    window.removeEventListener('afterprint', limpa);
  };
  window.addEventListener('afterprint', limpa);
  document.body.classList.add('printing');
  const t = document.title;
  document.title = 'Relatorio-Fundicao-' + (flt.m || flt.p || 'Upstream').replace(/\s+/g, '') + '-' + d;
  setTimeout(() => {
    window.print();
    document.title = t;
  }, 150);
}
