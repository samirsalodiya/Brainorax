(() => {
  const consentKey = "brainorax_analytics_consent";
  const pixelId = "2244103676542777";
  let initialized = false;

  function ensurePixelQueue() {
    if (window.fbq) return;
    const fbq = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    window._fbq = fbq;
  }

  function loadPixel() {
    ensurePixelQueue();
    if (!initialized) {
      window.fbq("consent", "revoke");
      window.fbq("init", pixelId);
      initialized = true;
    }
    window.fbq("consent", "grant");
    window.fbq("track", "PageView");

    if (!document.querySelector('script[data-brainorax-meta-pixel="true"]')) {
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://connect.facebook.net/en_US/fbevents.js";
      script.dataset.brainoraxMetaPixel = "true";
      document.head.appendChild(script);
    }
  }

  function applyConsent() {
    let consent = "unset";
    try {
      consent = localStorage.getItem(consentKey) || "unset";
    } catch {
      // Fail closed when storage is unavailable.
    }
    if (consent === "accepted") loadPixel();
    else if (window.fbq) window.fbq("consent", "revoke");
  }

  applyConsent();
  window.addEventListener("brainorax:privacy-choice", applyConsent);
  window.addEventListener("storage", (event) => {
    if (event.key === consentKey) applyConsent();
  });
})();
