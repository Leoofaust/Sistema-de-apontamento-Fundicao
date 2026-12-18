/* ==========================================================================
   views/report.js — Relatório do dia
   Para cada máquina, monta uma tabela no modelo do PDF (FGQ-CBA-AL-FUN-0013):
   planejado, realizado (bruta) e ritmo por turno, mais os detalhes preenchidos,
   barras de planejado x bruto e as ocorrências. Respeita os filtros de
   processo, máquina e turno, e o dia escolhido (repDay).
   ========================================================================== */
// Versão completa de cada cartão (aberta ao tocar no cartão), indexada pela máquina. Preenchida por repHtml().
const repFull = {};
// Botão que vira o cartão (alternativa a segurar o clique, útil no teclado).
const RC_VIRAR =
  '<button type="button" class="rcb" data-act="rcflip" aria-label="Virar o cartão" title="Virar o cartão"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg></button>';
function repHtml() {
  Object.keys(repFull).forEach(k => delete repFull[k]);
  const SX = flt.s ? [flt.s] : SH; // turnos exibidos (todos ou só o filtrado)
  const d = repDay(); // dia do relatório
  const f = (v, n) => (v == null ? '' : n1(v, n)); // formata número (vazio se nulo)
  const pc = (b, p) => (p > 0 ? (b / p) * 100 : 0); // ritmo em %
  const cl = v => (v >= 100 ? 'g' : 'r'); // classe do chip: verde (g) ou vermelho (r)
  // Torna o elemento clicável: abre o detalhe do apontamento do turno (mesma tela do Painel do dia) ou, se o turno não tem
  // apontamento e o perfil pode registrar, abre o formulário já com máquina, dia e turno.
  const go = (r, sh, m) =>
    r
      ? ` data-act="open" data-id="${r.id}" tabindex="0" role="button" title="Abrir o apontamento do turno"`
      : m && canNew()
        ? ` data-act="new" data-k="${d}|${sh || ''}|${m}" tabindex="0" role="button" title="Sem apontamento: registrar agora"`
        : '';

  // Um cartão por máquina.
  // Só aparecem as máquinas que já têm algum apontamento no dia (e no turno filtrado, se houver).
  const out = scope()
    .filter(x => recs.some(r => r.date == d && r.mach == x.m && (!flt.s || r.shift == flt.s)))
    .map(x => {
      // ---- Dados da máquina no dia ----
      const col = SX.map(s => recs.find(r => r.date == d && r.shift == s && r.mach == x.m)); // registro de cada turno
      const Tr = x.p == T; // true quando o processo é Tarugo (usa "cargas" em vez de toneladas)
      const n = Tr ? 0 : 1; // casas decimais: 0 para cargas, 1 para toneladas
      const P = col.map(r => (r ? plan(r) : null)); // planejado por turno
      const B = col.map(r => (r ? bruta(r) || null : null)); // realizado (bruta) por turno
      const sp = P.reduce((a, b) => a + b, 0); // planejado total do dia
      const sb = B.reduce((a, b) => a + b, 0); // realizado total do dia
      const mx = Math.max(1, ...P.filter(v => v != null), ...B.filter(v => v != null)); // maior valor (escala das barras)

      // Linha de detalhe: rótulo + um valor por turno + célula vazia sob "Resumo diário".
      const row = (rotulo, fn) =>
        `<tr><td>${rotulo}</td>${col.map((r, i) => `<td${go(r, SX[i], x.m)}>${r ? esc(fn(r) ?? '') : ''}</td>`).join('')}<td></td></tr>`;

      // ---- Linhas de detalhe, conforme o processo ----
      let det = '';
      if (Tr) {
        // Tarugo: uma linha para cada carga do turno (corrida | lote · liga · peças vazadas).
        const nc = Math.max(1, ...col.map(r => (r ? ctArr(r).length : 0)));
        det = Array.from({length: nc}, (_, i) => i)
          .map(i => row('Carga ' + (i + 1), r => (ctArr(r)[i] ? ctTxt(ctArr(r)[i]) : '')))
          .join('');
      }
      if (x.p == LI) {
        // Lingote: quantidade de cada liga (t).
        // Uma linha para cada liga que aparece em algum turno do dia, mais as concessões.
        const nomes = [...new Set(col.flatMap(r => (r ? lgArr(r).map(a => a.liga) : [])))];
        det =
          [
            ...(nomes.length ? nomes : ['Ligas']).map(nome =>
              row(nome + ' (t)', r => (lgArr(r).find(a => a.liga == nome) || {}).t)
            ),
            row('Concessões (t)', r => r.lc)
          ].join('');
      }
      if (x.p == V) {
        // Vergalhão: cargas, pernas do RM e rolos.
        const nc = Math.max(1, ...col.map(r => (r ? cvArr(r).length : 0)));
        det =
          Array.from({length: nc}, (_, i) => i)
            .map(i => row('Carga ' + (i + 1), r => (cvArr(r)[i] ? cvTxt(cvArr(r)[i]) : '')))
            .join('') +
          PERNAS.map(([nome, k]) => row(nome + (PERNAS_EM_PCT ? ' (%)' : ' (t)'), r => r[k])).join('') +
          ROLOS.map(([nome, k]) => row(nome, r => r[k])).join('') +
          row('Rolos para resfriamento', r => r.rol_res);
      }
      if (fornos(x.m).length) {
        // Limpeza dos fornos da máquina (situação, quantidade e observação).
        det += fornos(x.m)
          .map((forno, i) =>
            row(
              forno,
              r =>
                (r['f' + i + 's'] || '') +
                (r['f' + i + 'q'] ? ' (' + r['f' + i + 'q'] + ')' : '') +
                (r['f' + i + 'o'] ? ' · ' + r['f' + i + 'o'] : '')
            )
          )
          .join('');
      }
      // Todos os processos: empilhadeira.
      det += row('Empilhadeira', r => (r.em || '') + (r.emo ? ' · ' + r.emo : ''));

      // ---- Ocorrências de cada turno ----
      const oc =
        col
          .map((r, i) =>
            r && r.ocpv ? `<p class="note go"${go(r, SX[i], x.m)}><b>${SX[i]}</b> · ${esc(r.op)}: ${esc(r.ocpv)}</p>` : ''
          )
          .join('') || '<p class="note">Sem ocorrências registradas neste dia.</p>';

      // Apontamentos da máquina no dia: o card inteiro abre o detalhe (se há mais de um turno, abre todos empilhados).
      const tem = col.filter(Boolean);

      // ---- Peças da tabela ----
      // Cabeçalho: Turno | turnos... | Resumo.
      const thead =
        `<thead><tr><th>Turno</th>${SX.map((s, i) => `<th${go(col[i], SX[i], x.m)}>${s}</th>`).join('')}` +
        `<th>${flt.s ? 'Resumo do turno' : 'Resumo diário'}</th></tr></thead>`;

      // Linha "planejado": valores por turno + total.
      const linhaPlan =
        `<tr><td>${Tr ? 'Carga planejada' : 'Produção planejada (t)'}</td>` +
        `${P.map((v, i) => `<td${go(col[i], SX[i], x.m)}>${f(v, n)}</td>`).join('')}<td class="s">${f(sp, n)}</td></tr>`;

      // Linha "bruta": valores por turno + total.
      const linhaBruta =
        `<tr><td>${Tr ? 'Carga real' : 'Produção real (t)'}</td>` +
        `${B.map((v, i) => `<td${go(col[i], SX[i], x.m)}>${f(v, n)}</td>`).join('')}<td class="s">${f(sb, n)}</td></tr>`;

      // Linha "média ritmo": chip verde/vermelho por turno e para o total.
      const linhaRitmo =
        `<tr><td>Média ritmo (%)</td>` +
        P.map((p, i) =>
          B[i] == null
            ? `<td${go(col[i], SX[i], x.m)}>0,0%</td>`
            : `<td${go(col[i], SX[i], x.m)}><span class="chip ${cl(pc(B[i], p))}">${f(pc(B[i], p), 1)}%</span></td>`
        ).join('') +
        `<td class="s">${sp ? `<span class="chip ${cl(pc(sb, sp))}">${f(pc(sb, sp), 1)}%</span>` : '–'}</td></tr>`;

      // Tarugo: linha "RM mesa (%)" (mesmo chip verde/vermelho do ritmo) por turno e para o dia.
      const chipRM = v => (v == null ? '–' : `<span class="chip ${rmCor(x.p, v)}">${f(v, rmDec(x.p))}%</span>`);
      const linhaRM = temRM(x.p)
        ? `<tr><td>${Tr ? 'RM mesa (%)' : 'RM (%)'}</td>${col.map((r, i) => `<td${go(col[i], SX[i], x.m)}>${chipRM(rmDe(r))}</td>`).join('')}<td class="s">${chipRM(rmDeSoma(col.filter(Boolean)))}</td></tr>`
        : '';

      // Barras de planejado x bruto de cada turno.
      const barras = SX.map(
        (s, i) =>
          `<div class="sh${col[i] ? ' go' : ''}"${go(col[i], SX[i], x.m)}><div class="cap">${s}${col[i] ? ' <span class="ver">ver turno ›</span>' : ''}</div>` +
          bar('Plan.', P[i] || 0, mx, 'p', f(P[i] || 0, n)) +
          bar('Real', B[i] || 0, mx, 'b', f(B[i] || 0, n)) +
          `</div>`
      ).join('');

      // ---- Cartão da máquina: frente (resumo), verso (continuação) e versão completa ----
      const titulo = `${x.m} · ${x.p}`,
        tab = corpo => `<div class="tw"><table>${thead}<tbody>${corpo}</tbody></table></div>`,
        resumo = linhaPlan + linhaBruta + linhaRitmo + linhaRM;
      repFull[x.m] =
        `<div class="ch">${titulo}<button type="button" class="rcb" data-act="rcclose" aria-label="Fechar" title="Fechar">×</button></div>` +
        tab(resumo + det) +
        `<div class="cg">${barras}</div>${oc}`;
      return (
        `<div class="rc" data-act="rcexp" data-m="${esc(x.m)}" tabindex="0" role="button" aria-label="${esc(titulo)}: abrir completo. Segure para virar." title="Toque: ver completo · Segure: virar">` +
        `<div class="rc-in">` +
        `<div class="card rc-f"><div class="ch">${titulo}${RC_VIRAR}</div>${tab(resumo)}<p class="rch">Toque para ver completo · segure para virar</p></div>` +
        `<div class="card rc-b"><div class="ch">${titulo} · continuação${RC_VIRAR}</div><div class="rc-s">${tab(det)}<div class="cg">${barras}</div>${oc}</div></div>` +
        `</div></div>`
      );
    })
    .join('');

  return (
    (out ? `<div class="rep">${out}</div>` : `<p class="note">Nenhuma máquina apontada em ${fmt(d)}/${d.slice(0, 4)}.</p>`) +
    `<p class="note">Data do relatório: ${fmt(d)}/${d.slice(0, 4)}. Ritmo = real ÷ planejada. ` +
    `RM mesa (Tarugo) = peças vazadas ÷ capacidade da mesa pela bitola (6 = 140 · 7 a 9 = 84 · 10 = 54). Verde: igual ou acima de 100%. Vermelho: abaixo de 100%. ` +
    `RM (Vergalhão) = (produção bruta − rejeição, setup, escória, bloco, rolinho, barra, picotado e retrabalho) ÷ produção bruta.</p>`
  );
}
