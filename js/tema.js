/* ==========================================================================
   tema.js — Tema claro / escuro
   Carregado no <head> para aplicar a escolha salva antes da tela aparecer (sem piscar).
   Sem escolha salva, segue o tema do aparelho. O botão sol/lua fica ao lado do nome do usuário.
   ========================================================================== */
(function () {
  try {
    var t = localStorage.getItem('tema');
    if (t === 'dark' || t === 'light') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();

// Está no tema escuro agora? (escolha do usuário ou, se não houver, a do aparelho)
function temaEscuro() {
  var a = document.documentElement.getAttribute('data-theme');
  return a ? a === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
}
// Mostra o ícone que leva ao outro tema: sol no tema escuro, lua no claro.
function temaIcone() {
  var b = document.getElementById('themebtn');
  if (!b) return;
  var d = temaEscuro();
  b.innerHTML = ico(d ? 'sun' : 'moon', 18);
  b.title = d ? 'Mudar para o tema claro' : 'Mudar para o tema escuro';
  b.setAttribute('aria-label', b.title);
  var m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', d ? '#0f1424' : '#1b2b9e');
}
function temaAplicar(t) {
  document.documentElement.setAttribute('data-theme', t);
  try {
    localStorage.setItem('tema', t);
  } catch (e) {}
  temaIcone();
}
document.addEventListener('click', function (e) {
  if (e.target.closest && e.target.closest('#themebtn')) temaAplicar(temaEscuro() ? 'light' : 'dark');
});
document.addEventListener('DOMContentLoaded', temaIcone);
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', temaIcone);
