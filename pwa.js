(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  let deferredPrompt = null;
  const installCard = document.getElementById('installAppCard');
  const installBtn = document.getElementById('installAppBtn');
  const installHint = document.getElementById('installHintText');
  const iosModal = document.getElementById('iosInstallModal');
  const iosCloseBtn = document.getElementById('closeIosModalBtn');

  function isStandalone() {
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true
    );
  }

  function isIosSafari() {
    const ua = window.navigator.userAgent || '';
    const isIos = /iphone|ipad|ipod/i.test(ua);
    const isSafari = /safari/i.test(ua) && !/crios|fxios|edgios/i.test(ua);
    return isIos && isSafari;
  }

  function showInstallCard(mode) {
    if (!installCard || isStandalone()) return;
    installCard.hidden = false;
    if (mode === 'ios' && installHint) {
      installHint.textContent = 'أضف البوابة إلى شاشة الآيفون للوصول السريع مثل التطبيق.';
    }
  }

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    showInstallCard('android');
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    if (installCard) installCard.hidden = true;
  });

  if (installCard && !isStandalone() && isIosSafari()) {
    showInstallCard('ios');
  }

  if (installBtn) {
    installBtn.addEventListener('click', function () {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function (result) {
          if (result && result.outcome === 'accepted' && installCard) {
            installCard.hidden = true;
          }
          deferredPrompt = null;
        });
      } else if (iosModal) {
        iosModal.hidden = false;
      }
    });
  }

  function closeIosModal() {
    if (iosModal) iosModal.hidden = true;
  }

  if (iosCloseBtn) {
    iosCloseBtn.addEventListener('click', closeIosModal);
  }

  if (iosModal) {
    iosModal.addEventListener('click', function (event) {
      if (event.target === iosModal) closeIosModal();
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && iosModal && !iosModal.hidden) {
      closeIosModal();
    }
  });
})();
