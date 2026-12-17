/* ==========================================================================
   views/repcard.js — Cartões do Relatório do dia (um por máquina)
   Toque: abre o cartão completo numa janela. Segurar o clique (0,5 s): o cartão
   gira e mostra o verso, com a continuação das informações. Segurar de novo
   (ou tocar no botão ↻) desvira. O HTML de cada cartão vem de repHtml() (report.js).
   ========================================================================== */
const RC_SEGURAR = 500; // tempo, em ms, para o clique segurado virar o cartão

// Vira o cartão (frente <-> verso).
function rcVirar(c) {
  if (!c) return;
  const v = c.classList.toggle('flip');
  c.querySelector('.rc-f').setAttribute('aria-hidden', v);
  c.querySelector('.rc-b').setAttribute('aria-hidden', !v);
}
// Abre o cartão completo (mesmas informações da frente e do verso) numa janela.
function rcExpandir(m) {
  if (!repFull[m]) return;
  rcFechar();
  const o = document.createElement('div');
  o.className = 'rc-ov';
  o.innerHTML = `<div class="card rc-box" role="dialog" aria-modal="true" aria-label="${esc(m)}">${repFull[m]}</div>`;
  // Tocar fora do cartão fecha; tocar num turno ou num "ver turno" fecha e segue para o apontamento.
  o.addEventListener('click', e => {
    if (e.target == o || e.target.closest('[data-act]')) rcFechar();
  });
  document.body.appendChild(o);
  document.body.classList.add('rc-aberto');
  if (typeof decorar == 'function') decorar(o);
  o.querySelector('.rcb').focus();
}
function rcFechar() {
  document.querySelectorAll('.rc-ov').forEach(o => o.remove());
  document.body.classList.remove('rc-aberto');
}
document.addEventListener('keydown', e => {
  if (e.key == 'Escape' && document.querySelector('.rc-ov')) rcFechar();
});

// ---- Segurar o clique para virar ----
let rcTimer = null,
  rcX = 0,
  rcY = 0,
  rcEngole = false;
// Cancela a contagem (soltou antes do tempo ou o dedo/mouse andou: era rolagem).
const rcParar = () => {
  clearTimeout(rcTimer);
  rcTimer = null;
  document.querySelectorAll('.rc.holding').forEach(c => c.classList.remove('holding'));
};
document.addEventListener('pointerdown', e => {
  rcEngole = false;
  const c = e.target.closest('.rc');
  if (!c || e.button > 0 || e.target.closest('.rcb')) return;
  rcX = e.clientX;
  rcY = e.clientY;
  c.classList.add('holding');
  rcTimer = setTimeout(() => {
    rcParar();
    rcEngole = true; // o clique que vem ao soltar não deve abrir nada
    rcVirar(c);
    if (navigator.vibrate) navigator.vibrate(15);
  }, RC_SEGURAR);
});
document.addEventListener('pointermove', e => {
  if (rcTimer && Math.hypot(e.clientX - rcX, e.clientY - rcY) > 10) rcParar();
});
['pointerup', 'pointercancel'].forEach(ev =>
  document.addEventListener(ev, () => {
    rcParar();
    if (rcEngole) setTimeout(() => (rcEngole = false), 400); // se o clique não vier (soltou fora), libera
  })
);
// Engole o clique que vem logo depois de segurar.
document.addEventListener(
  'click',
  e => {
    if (rcEngole) {
      rcEngole = false;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true
);
// No celular, segurar abriria o menu do sistema.
document.addEventListener('contextmenu', e => {
  if (e.target.closest('.rc')) e.preventDefault();
});
