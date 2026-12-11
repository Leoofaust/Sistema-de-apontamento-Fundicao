/* ==========================================================================
   ui.js — Componentes de interface reutilizáveis
   Aviso rápido (toast), navegação entre telas, select, chip de ritmo e barra.
   ========================================================================== */

// Mostra uma mensagem rápida na parte de baixo da tela por ~2,6 segundos.
function toast(m) {
  const t = $('toast');
  t.textContent = m;
  t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (t.hidden = true), 2600);
}

// Troca de tela. Exemplo: go('det', {sel: 12}) abre o detalhe do apontamento 12.
function go(p, o = {}) {
  // Com Supabase: ao abrir telas de consulta, atualiza os dados em segundo plano (no máx. a cada 10 s).
  if (SB && ['list', 'rep', 'ins'].includes(p)) dbRefresh().then(ok => ok && pg == p && view());
  pg = p;
  sel = o.sel ?? null;
  grp = o.grp ?? null;
  edit = o.edit ?? null;
  pre = o.pre ?? null;
  draw(); // draw() fica em router.js
}

// Gera as <option> de um <select>. "all" é o texto da primeira opção (valor vazio).
const opt = (arr, v, all) =>
  `<option value="">${all}</option>` +
  arr.map(x => `<option ${x == v ? 'selected' : ''}>${x}</option>`).join('');

// "Chip" de ritmo: verde quando >= 100%, vermelho quando abaixo.
const rchip = v => (v == null ? '–' : `<span class="chip ${v >= 100 ? 'g' : 'r'}">${n1(v)}%</span>`);

// Barra horizontal de gráfico.
//   l = rótulo, v = valor, max = valor que representa 100% da barra,
//   c = classe de cor (p, b, gd, rd), tx = texto à direita, mk = posição (%) do marcador de meta.
const bar = (l, v, max, c, tx, mk) =>
  `<div class="br"><span>${l}</span><div class="tk"><i class="${c}" style="width:${Math.max(0, Math.min(100, max ? (v / max) * 100 : 0))}%"></i>${mk ? `<u style="left:${mk}%"></u>` : ''}</div><b>${tx}</b></div>`;
