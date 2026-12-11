/* ==========================================================================
   pwa.js — Instalar como aplicativo (celular e computador)
   Android/Chrome: o botão "Instalar app" abre o aviso nativo de instalação.
   iPhone/iPad (Safari): não existe aviso nativo; o botão mostra o passo a passo.
   Depois de instalado (ou em modo aplicativo) os botões somem.
   ========================================================================== */
let installEv = null;
const emApp = () => (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true,
  ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform == 'MacIntel' && navigator.maxTouchPoints > 1),
  web = /^https?:$/.test(location.protocol) && !!document.querySelector('link[rel=manifest]');

// Mostra ou esconde todos os botões de instalar (classe .pwa-btn).
function pwaBotoes() {
  const mostra = web && !emApp() && (installEv || ios);
  document.querySelectorAll('.pwa-btn').forEach(b => (b.hidden = !mostra));
}
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  installEv = e;
  pwaBotoes();
});
window.addEventListener('appinstalled', () => {
  installEv = null;
  pwaBotoes();
  toast('Aplicativo instalado.');
});
// Clique no botão: instala (Android/Chrome) ou explica (iPhone).
document.addEventListener('click', async e => {
  if (!e.target.closest('.pwa-btn')) return;
  if (installEv) {
    installEv.prompt();
    await installEv.userChoice;
    installEv = null;
    return pwaBotoes();
  }
  const ov = document.createElement('div');
  ov.className = 'ok-ov';
  ov.innerHTML = `<div class="ok-card" style="text-align:left"><div class="ok-t" style="opacity:1;animation:none;margin-bottom:8px">Instalar no iPhone</div>
    <ol style="margin:0 0 14px 18px;padding:0;line-height:1.7;font-size:14px"><li>Abra este site no <b>Safari</b>.</li><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima).</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li></ol>
    <button class="pri full" type="button">Entendi</button></div>`;
  ov.onclick = () => ov.remove();
  document.body.appendChild(ov);
});
pwaBotoes();
// Registra o service worker (só em https ou localhost; abrindo o arquivo direto não se aplica).
if (web && 'serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
