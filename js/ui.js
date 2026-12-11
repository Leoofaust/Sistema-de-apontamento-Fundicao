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

// Retorno visual ao enviar um novo apontamento: check animado, resumo e confete leve.
// Fecha sozinho em ~3 s ou ao tocar. Com "reduzir movimento" no sistema, aparece sem animação.
function sucesso(r) {
  const old = document.getElementById('ok-ov');
  if (old) old.remove();
  const cores = ['#1b2b9e', '#3d7bff', '#22b8d8', '#f5a524', '#22c55e'],
    conf = Array.from({length: 22}, (_, i) => {
      const a = (i / 22) * 6.283 + (i % 3) * 0.2,
        d = 120 + ((i * 37) % 90);
      return `<i style="--dx:${Math.round(Math.cos(a) * d)}px;--dy:${Math.round(Math.sin(a) * d - 30)}px;--r:${(i * 83) % 360}deg;--c:${cores[i % 5]};--dl:${(i % 5) * 0.03}s"></i>`;
    }).join(''),
    ov = document.createElement('div');
  ov.id = 'ok-ov';
  ov.className = 'ok-ov';
  ov.setAttribute('role', 'status');
  ov.innerHTML = `<div class="ok-card"><div class="ok-conf">${conf}</div>
    <svg class="ok-svg" width="96" height="96" viewBox="0 0 96 96" aria-hidden="true"><path class="ok-ring" d="M48 6a42 42 0 1 1 0 84a42 42 0 1 1 0-84"/><path class="ok-tick" d="M29 49l13 13 26-28"/></svg>
    <div class="ok-t">Apontamento enviado!</div>
    <div class="ok-s">${esc(r.mach)} · Turno ${esc(r.shift)} · ${fmt(r.date)}/${r.date.slice(0, 4)}</div>
    <div class="ok-h">Obrigado, ${esc(String(r.op || '').split(' ')[0])}. Seu registro já está no painel.</div></div>`;
  const fecha = () => {
    ov.classList.add('out');
    setTimeout(() => ov.remove(), 250);
  };
  ov.onclick = fecha;
  document.body.appendChild(ov);
  try {
    navigator.vibrate && navigator.vibrate(30);
  } catch (e) {}
  setTimeout(fecha, 3000);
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
