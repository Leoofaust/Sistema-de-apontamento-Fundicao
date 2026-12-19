/* ==========================================================================
   ui.js — Componentes de interface reutilizáveis
   Aviso rápido (toast), navegação entre telas, select, chip de ritmo e barra.
   ========================================================================== */

// Mostra uma mensagem rápida na parte de baixo da tela por ~2,6 segundos.
function toast(m) {
  const t = $('toast');
  t.className = 'toast';
  t.textContent = m;
  t.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (t.hidden = true), 2600);
}

// Aviso de sucesso discreto (edição salva): pílula verde que sobe, com check desenhado e brilho passando.
function toastOk(m) {
  const t = $('toast');
  clearTimeout(toast.t);
  t.className = 'toast okt';
  t.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle class="o-c" cx="12" cy="12" r="10"/><path class="o-t" d="M7 12.5l3.2 3.2L17 9"/></svg><span>${esc(m)}</span>`;
  t.hidden = false;
  try {
    navigator.vibrate && navigator.vibrate(20);
  } catch (e) {}
  toast.t = setTimeout(() => {
    t.hidden = true;
    t.className = 'toast';
  }, 2600);
}

// Retorno visual ao enviar um novo apontamento: check animado, resumo e confete leve.
// Fecha sozinho em ~3 s ou ao tocar. Com "reduzir movimento" no sistema, aparece sem animação.
// ed = número de campos alterados (edição): muda os textos e usa confete só verde.
function sucesso(r, ed) {
  const old = document.getElementById('ok-ov');
  if (old) old.remove();
  const cores = ed ? ['#137a4d', '#22c55e', '#6fd0a0', '#86efac', '#16a34a'] : ['#1b2b9e', '#3d7bff', '#22b8d8', '#f5a524', '#22c55e'],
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
    <div class="ok-t">${ed ? 'Alterações salvas!' : 'Apontamento enviado!'}</div>
    <div class="ok-s">${esc(r.mach)} · Turno ${esc(r.shift)} · ${fmt(r.date)}/${r.date.slice(0, 4)}</div>
    <div class="ok-h">${ed ? `${ed} ${ed == 1 ? 'campo atualizado' : 'campos atualizados'}. Tudo registrado no histórico.` : `Obrigado, ${esc(String(r.op || '').split(' ')[0])}. Seu registro já está no painel.`}</div></div>`;
  if (ed) ov.classList.add('ed');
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

// ===== Ícones (traço simples, herdam a cor do texto) =====
const ICONS = {
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  factory: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1M12 18h1M7 18h1"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  pie: '<path d="M21 12c.55 0 1-.45.95-1A10 10 0 0 0 13 2.05c-.55-.05-1 .4-1 .95v8a1 1 0 0 0 1 1z"/><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>',
  disc: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="3"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
  history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
  chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
  percent: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  flask: '<path d="M10 2v7.53a2 2 0 0 1-.21.9L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.07-10.13a2 2 0 0 1-.21-.9V2"/><path d="M8.5 2h7M7 16h10"/>',
  grid: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  clip: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  cal: '<path d="M8 2v4M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8"/>',
  plus: '<circle cx="12" cy="12" r="10"/><path d="M8 12h8M12 8v8"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
  down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
  back: '<path d="m12 19-7-7 7-7M19 12H5"/>',
  edit: '<path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/><path d="m15 5 4 4"/>',
  save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7"/>',
  send: '<path d="M21 3 3 11l7 3 3 7zM10 14 21 3"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
  checkc: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-2.93 1.41-1.41m11.32-11.32 1.41-1.41M2 12h2m16 0h2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  sunrise: '<path d="M12 2v8m-6.78 3.22 1.41 1.41M2 18h2m16 0h2m-3.22-4.78-1.41 1.41M22 22H2M16 6l-4 4-4-4M16 18a4 4 0 0 0-8 0"/>',
  filter: '<path d="M22 3H2l8 9.46V19l4 2v-8.54z"/>'
};
const ico = (n, z = 16) => `<svg class="ico" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
// Coloca o ícone certo na frente de cada título de seção e botão, pelo texto (roda depois de desenhar cada tela).
const ICO_TXT = [
  [/^Identificação/, 'user'], [/^Produção por liga/, 'flask'], [/^Produção/, 'factory'], [/^Cargas/, 'package'], [/^Pernas do RM/, 'pie'], [/^Rolos/, 'disc'],
  [/^Limpeza dos fornos/, 'flame'], [/^Empilhadeira/, 'truck'], [/^Ocorrências/, 'alert'], [/^Histórico/, 'history'], [/^Ritmo/, 'gauge'],
  [/^Planejado e realizado/, 'chart'], [/^RM/, 'percent'], [/^Peças vazadas/, 'grid'], [/^Resumo do apontamento/, 'clip'], [/^Turnos dos últimos/, 'cal'],
  [/^Horas e produt/, 'clock'], [/^Consumo de sucata/, 'package'], [/^Inspeção de panelão/, 'flask'], [/^Equipamentos/, 'truck'], [/^Troca da caixa/, 'refresh'], [/^Relatório do dia/, 'file'], [/^Estoque/, 'package'], [/^Incluir nova revisão/, 'plus'], [/^Pendências/, 'checkc'], [/· (Lingote|Tarugo|Vergalhão)( · continuação)?$/, 'factory']
];
const ICO_ACT = {ins: 'bulb', pdf: 'down', back: 'back', edit: 'edit', save: 'send', savest: 'save', est: 'refresh', clear: 'filter'};
function decorar(raiz = document) {
  raiz.querySelectorAll('#view h3, #view .ch, #view .stt').forEach(e => {
    if (e.querySelector('.ico')) return;
    const t = e.textContent.trim(),
      m = ICO_TXT.find(([re]) => re.test(t));
    if (m) e.insertAdjacentHTML('afterbegin', ico(m[1], 17));
  });
  // Cartões de números do Painel.
  const KP = {Realizados: 'checkc', Pendentes: 'clock', Alterados: 'edit', 'Ritmo médio': 'gauge'};
  raiz.querySelectorAll('#view .kp').forEach(k => {
    const n = KP[k.querySelector('span')?.textContent.trim()];
    if (n && !k.querySelector('.ico')) k.insertAdjacentHTML('beforeend', ico(n, 22));
  });
  raiz.querySelectorAll('#view button[data-act], #bar button[data-act]').forEach(b => {
    const n = ICO_ACT[b.dataset.act];
    if (!n || b.querySelector('.ico')) return;
    b.insertAdjacentHTML('afterbegin', ico(n, 16));
    b.classList.add('wi');
  });
}

// Saudação do Painel: muda com o horário (bom dia, boa tarde, boa noite) e usa o primeiro nome do usuário.
function saudacao() {
  const h = new Date().getHours(),
    [txt, ic] = h >= 5 && h < 12 ? ['Bom dia', 'sunrise'] : h >= 12 && h < 18 ? ['Boa tarde', 'sun'] : ['Boa noite', 'moon'],
    nome = String(ME || '').trim().split(/\s+/)[0],
    d0 = new Date().toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'}),
    dia = d0.charAt(0).toUpperCase() + d0.slice(1);
  return `<div class="hello"><div><span class="eyebrow">Visão geral da fundição</span><h2>${ico(ic, 26)}${txt}${nome ? ', ' + esc(nome) : ''}</h2><p>Acompanhe os turnos e a produção das máquinas.</p></div><span class="hdate">${dia}</span></div>`;
}
