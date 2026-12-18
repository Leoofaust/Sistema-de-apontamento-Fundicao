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
    `<rect x="${W / 2 + 6}" y="${H - 9}" width="7" height="7" fill="#4f90d9"/><text x="${W / 2 + 16}" y="${H - 2.5}" font-size="8" fill="#333">Real</text>`;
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
      PERNAS.map(([nome, k]) => row(nome + (PERNAS_EM_PCT ? ' (%)' : ' (t)'), r => r[k])).join('') +
      ROLOS.map(([nome, k]) => row(nome, r => r[k])).join('') +
      row('Rolos para resfriamento', r => r.rol_res);
  }
  fornos(x.m).forEach((forno, i) => {
    det += row('Limpeza ' + forno, r => (r['f' + i + 's'] || '') + (r['f' + i + 'q'] ? ' (' + r['f' + i + 'q'] + ')' : '') + (r['f' + i + 'o'] ? ' · ' + r['f' + i + 'o'] : ''));
  });
  if (x.p == LI) det += liGrupos(x.m).flatMap(([, ls]) => ls).map(([a, fn]) => row(a, fn)).join('');
  else det += row('Empilhadeira', r => (r.em || '') + (r.emo ? ' · ' + r.emo : ''));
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
    `<div class="pm${x.p == LI ? " li" : ""}"><div class="pt">${esc(x.m)} · ${esc(x.p)}</div>` +
    `<table class="pr"><colgroup><col style="width:31%"><col><col><col><col></colgroup><thead><tr><th class="lb">Turno</th>${SH.map(s => `<th>${s}</th>`).join('')}<th>Resumo diário</th></tr></thead><tbody>` +
    `<tr><td class="lb">${Tr ? 'Carga planejada' : 'Produção planejada (t)'}</td>${P.map((v, i) => `<td>${col[i] ? n1(v, n) : ''}</td>`).join('')}<td class="s">${n1(sp, n)}</td></tr>` +
    `<tr><td class="lb">${Tr ? 'Carga real' : 'Produção real (t)'}</td>${B.map((v, i) => `<td>${col[i] ? n1(v, n) : ''}</td>`).join('')}<td class="s">${n1(sb, n)}</td></tr>` +
    `<tr><td class="lb">Média ritmo (%)</td>${ritmo}<td class="s ${cl(sb, sp)}">${rt(sb, sp)}</td></tr>` +
    (Tr ? `<tr><td class="lb">RM mesa (%)</td>${col.map((r, i) => `<td class="${rmMesa(r) == null ? '' : rmMesa(r) >= 100 ? 'g' : 'r'}">${rmMesa(r) == null ? '' : n1(rmMesa(r), 1) + '%'}</td>`).join('')}<td class="s">${mesaSoma(col.filter(Boolean)) == null ? '–' : n1(mesaSoma(col.filter(Boolean)), 1) + '%'}</td></tr>` : '') +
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
    `<div class="leg2"><b>Ritmo</b> = real ÷ planejada · <span class="g">Igual ou acima de 100%: executou mais que o planejado</span> · <span class="r">Abaixo de 100%: executou abaixo do planejado</span></div>` +
    `<table class="pr rv"><thead><tr><th>Data</th><th>Revisão</th><th>Histórico de revisões - Descrição</th><th>Responsável</th></tr></thead><tbody>${rv}</tbody></table>` +
    `<table class="pr as"><tr><td>Elaborador:<br>&nbsp;</td><td>Verificador:<br>&nbsp;</td><td>Aprovador:<br>&nbsp;</td></tr></table>`
  );
}

// HTML das páginas do PDF para um dia e uma lista de máquinas.
function pdfHtml(d, ms) {
  const pgs = [];
  // Duas máquinas por página; o Lingote (controle do turno mais longo) fica sozinho na página.
  ms.forEach(x => {
    const u = pgs[pgs.length - 1];
    if (u && u.length < 2 && x.p != LI && u[0].p != LI) u.push(x);
    else pgs.push([x]);
  });
  // Vergalhão (processo ou Properzi 3): usa o modelo próprio do formulário do Vergalhão (pdf-ver.js).
  if (ms.every(x => x.p == V)) return ms.map(x => pdfVergalhao(d, x.m)).join('');
  return pgs
    .map(
      (g, i) =>
        `<section class="pp">${pdfCabecalho(d, ms)}<div class="pc">${g.map(x => pdfMaquina(x, d)).join('')}</div>${i == pgs.length - 1 ? pdfRodape() : ''}</section>`
    )
    .join('');
}

// Nome sugerido do arquivo: Relatorio-Fundicao-<máquina, processo ou Upstream>-<data>.
const pdfNome = (d, ms) =>
  'Relatorio-Fundicao-' + (ms.length == 1 ? ms[0].m : new Set(ms.map(x => x.p)).size == 1 ? ms[0].p : 'Upstream').replace(/\s+/g, '') + '-' + d;

// Imprime (ou salva em PDF) o dia e as máquinas escolhidos.
function pdfImprimir(d, ms) {
  const raiz = document.createElement('div');
  raiz.id = 'pdf-root';
  raiz.innerHTML = pdfHtml(d, ms);
  document.body.appendChild(raiz);
  const limpa = () => {
    raiz.remove();
    document.body.classList.remove('printing');
    window.removeEventListener('afterprint', limpa);
  };
  window.addEventListener('afterprint', limpa);
  document.body.classList.add('printing');
  const t = document.title;
  document.title = pdfNome(d, ms);
  setTimeout(() => {
    window.print();
    document.title = t;
  }, 150);
}

// ---- Janela "Exportar PDF": escolher dia, processo e máquinas, ver a prévia e só então exportar ----
const PDF_PROCS = [LI, T, V];
let pdfSel = null; // {d, p, ms: [nomes das máquinas marcadas], k: ampliação da prévia}

const pdfMaquinasDe = p => MS.filter(x => !p || x.p == p);
const pdfData = (o, d) => {
  const t = d ? new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) : new Date();
  t.setDate(t.getDate() + o);
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
};
const pdfIc = {
  doc: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
  x: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  l: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>',
  r: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>',
  dn: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  mn: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
  pl: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  ck: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  dl: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11m0 0l-4-4m4 4l4-4M5 20h14"/></svg>'
};

// Folha de estilo da prévia: copia o CSS da própria página para dentro do iframe.
const pdfEstilos = () =>
  [...document.querySelectorAll('head link[rel=stylesheet], head style')]
    .map(e => (e.tagName == 'LINK' ? `<link rel="stylesheet" href="${e.href}">` : e.outerHTML))
    .join('');

const pdfFit = () => {
  const f = document.getElementById('pdfm-fr');
  return f && f.clientWidth > 50 ? Math.min(1, (f.clientWidth - 24) / (210 * 3.7795)) : 1;
};

// Ajusta a folha A4 da prévia à largura da janela (vezes a ampliação escolhida). Feito daqui, pois o CSP bloqueia script no iframe.
function pdfZoom() {
  const f = document.getElementById('pdfm-fr');
  if (!f || !f.contentDocument) return;
  const z = Math.min(1.6, pdfFit() * pdfSel.k);
  f.contentDocument.documentElement.style.setProperty('--z', z);
  const o = document.getElementById('pdfm-pct');
  if (o) o.textContent = Math.round(z * 100) + '%';
}
window.addEventListener('resize', () => pdfSel && pdfZoom());

function pdfPrevia() {
  const f = document.getElementById('pdfm-fr'),
    ms = MS.filter(x => pdfSel.ms.includes(x.m)),
    ok = ms.length > 0;
  document.getElementById('pdfm-go').disabled = !ok;
  const css =
    '<style>html,body{background:#e6e9ee!important;margin:0}body{padding:16px 0 8px}#pdf-root{display:block!important;zoom:var(--z,1)}' +
    '#pdf-root .pp{box-sizing:border-box;width:210mm;min-height:297mm;padding:6mm;margin:0 auto 16px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.18),0 6px 20px rgba(0,0,0,.1)}</style>';
  f.srcdoc =
    '<!doctype html><html><head><meta charset="utf-8">' + pdfEstilos() + css + '</head><body><div id="pdf-root">' +
    (ok ? pdfHtml(pdfSel.d, ms) : '') + '</div></body></html>';
  f.onload = pdfZoom;
}

function pdfDesenha() {
  const q = id => document.getElementById(id),
    lista = pdfMaquinasDe(pdfSel.p),
    sel = MS.filter(x => pdfSel.ms.includes(x.m)),
    marc = lista.filter(x => pdfSel.ms.includes(x.m)).length;
  q('pdfm-proc').innerHTML = ['', ...PDF_PROCS]
    .map(p => `<button type="button" role="radio" aria-checked="${p == pdfSel.p}" data-p="${p}">${p || 'Todos'}</button>`)
    .join('');
  q('pdfm-maq').innerHTML = lista
    .map(x => `<button type="button" role="checkbox" aria-checked="${pdfSel.ms.includes(x.m)}" data-m="${esc(x.m)}"><i>${pdfIc.ck}</i><span>${esc(x.m)}</span><small>${esc(x.p)}</small></button>`)
    .join('');
  q('pdfm-cnt').textContent = marc + ' de ' + lista.length;
  q('pdfm-all').textContent = marc == lista.length ? 'Limpar' : 'Marcar todas';
  q('pdfm-d').value = pdfSel.d;
  q('pdfm-hoje').hidden = pdfSel.d == pdfData(0);
  const nome = sel.length ? pdfNome(pdfSel.d, sel) + '.pdf' : 'Nenhuma máquina marcada';
  q('pdfm-nome').textContent = nome;
  q('pdfm-info').innerHTML = sel.length
    ? `<b>${sel.length} ${sel.length == 1 ? 'máquina' : 'máquinas'}</b><span>${sel.every(x => x.p == V) ? 'Modelo do Vergalhão' : 'Modelo padrão'}</span>`
    : '<b>Marque ao menos uma máquina</b>';
  q('pdfm-sum').innerHTML =
    `<span><b>${fmt(pdfSel.d)}</b> · ${pdfSel.p || 'Todos os processos'} · ${sel.length} ${sel.length == 1 ? 'máquina' : 'máquinas'}</span>${pdfIc.dn}`;
}

function pdfFecha() {
  const m = document.getElementById('pdfm');
  if (m) m.remove();
  document.body.classList.remove('pdfm-open');
  document.removeEventListener('keydown', pdfTecla);
}
const pdfTecla = e => e.key == 'Escape' && pdfFecha();

function exportarPdf() {
  if (!MS.length) return toast('Nenhuma máquina para exportar.');
  const ini = scope();
  pdfSel = {d: repDay(), p: flt.p || '', ms: (ini.length ? ini : MS).map(x => x.m), k: 1};
  pdfFecha();
  const m = document.createElement('div');
  m.id = 'pdfm';
  m.className = 'pdfm';
  m.innerHTML =
    `<div class="pdfm-box" role="dialog" aria-modal="true" aria-label="Exportar PDF">` +
    `<header class="pdfm-h"><span class="pdfm-ico">${pdfIc.doc}</span><div class="pdfm-ht"><h2>Exportar PDF</h2><p id="pdfm-nome"></p></div><button type="button" class="pdfm-x" id="pdfm-x" aria-label="Fechar">${pdfIc.x}</button></header>` +
    `<button type="button" class="pdfm-sum" id="pdfm-sum" aria-expanded="false"></button>` +
    `<div class="pdfm-body"><aside class="pdfm-side" id="pdfm-side">` +
    `<section><div class="pdfm-l"><span>Data do relatório</span><button type="button" class="pdfm-lk" id="pdfm-hoje">Ir para hoje</button></div>` +
    `<div class="pdfm-step"><button type="button" id="pdfm-prev" aria-label="Dia anterior">${pdfIc.l}</button><input type="date" id="pdfm-d" aria-label="Data"><button type="button" id="pdfm-next" aria-label="Próximo dia">${pdfIc.r}</button></div></section>` +
    `<section><div class="pdfm-l"><span>Processo</span></div><div class="pdfm-seg" id="pdfm-proc" role="radiogroup"></div></section>` +
    `<section><div class="pdfm-l"><span>Máquinas <em id="pdfm-cnt"></em></span><button type="button" class="pdfm-lk" id="pdfm-all"></button></div><div class="pdfm-list" id="pdfm-maq" role="group"></div></section>` +
    `</aside><div class="pdfm-pv"><div class="pdfm-pvh"><span>Prévia</span><div class="pdfm-zm"><button type="button" id="pdfm-zo" aria-label="Diminuir">${pdfIc.mn}</button><output id="pdfm-pct">100%</output><button type="button" id="pdfm-zi" aria-label="Ampliar">${pdfIc.pl}</button><button type="button" class="pdfm-lk" id="pdfm-fit">Ajustar</button></div></div><iframe id="pdfm-fr" title="Prévia do PDF"></iframe></div></div>` +
    `<footer class="pdfm-f"><div class="pdfm-info" id="pdfm-info"></div><button type="button" class="sec" id="pdfm-c">Cancelar</button><button type="button" class="pri" id="pdfm-go">${pdfIc.dl}<span>Exportar PDF</span></button></footer></div>`;
  document.body.appendChild(m);
  document.body.classList.add('pdfm-open');
  document.addEventListener('keydown', pdfTecla);
  const q = id => document.getElementById(id);
  let tm;
  const muda = () => {
    pdfDesenha();
    clearTimeout(tm);
    tm = setTimeout(pdfPrevia, 120);
  };
  const dia = n => {
    pdfSel.d = pdfData(n, pdfSel.d);
    muda();
  };
  m.addEventListener('mousedown', e => e.target === m && pdfFecha());
  q('pdfm-x').onclick = q('pdfm-c').onclick = pdfFecha;
  q('pdfm-sum').onclick = () => {
    const a = q('pdfm-side').classList.toggle('open');
    q('pdfm-sum').setAttribute('aria-expanded', a);
    q('pdfm-sum').classList.toggle('open', a);
  };
  q('pdfm-prev').onclick = () => dia(-1);
  q('pdfm-next').onclick = () => dia(1);
  q('pdfm-hoje').onclick = () => ((pdfSel.d = pdfData(0)), muda());
  q('pdfm-d').onchange = e => {
    if (e.target.value) pdfSel.d = e.target.value;
    muda();
  };
  q('pdfm-proc').onclick = e => {
    const b = e.target.closest('button[data-p]');
    if (!b) return;
    pdfSel.p = b.dataset.p;
    pdfSel.ms = pdfMaquinasDe(pdfSel.p).map(x => x.m); // trocar o processo marca todas as dele
    muda();
  };
  q('pdfm-maq').onclick = e => {
    const b = e.target.closest('button[data-m]');
    if (!b) return;
    const n = b.dataset.m;
    pdfSel.ms = pdfSel.ms.includes(n) ? pdfSel.ms.filter(x => x != n) : [...pdfSel.ms, n];
    muda();
  };
  q('pdfm-all').onclick = () => {
    const todas = pdfMaquinasDe(pdfSel.p).map(x => x.m);
    pdfSel.ms = todas.every(n => pdfSel.ms.includes(n)) ? [] : todas;
    muda();
  };
  const zoom = k => {
    pdfSel.k = Math.max(0.5, Math.min(3, k));
    pdfZoom();
  };
  q('pdfm-zi').onclick = () => zoom(pdfSel.k * 1.25);
  q('pdfm-zo').onclick = () => zoom(pdfSel.k / 1.25);
  q('pdfm-fit').onclick = () => zoom(1);
  q('pdfm-go').onclick = () => {
    const ms = MS.filter(x => pdfSel.ms.includes(x.m));
    if (!ms.length) return;
    const d = pdfSel.d;
    pdfFecha();
    pdfImprimir(d, ms);
  };
  pdfDesenha();
  pdfPrevia();
}
