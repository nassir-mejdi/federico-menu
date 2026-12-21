/* Opens the phone's own AR camera with a dish on the table, in one tap.
 * iPhone/iPad: Quick Look (.usdz). Android: Scene Viewer (-ar.glb).
 * AR.ready: this phone can do it.  AR.open(slug, name): must be called from a tap. */
window.AR = (function () {
  const ua = navigator.userAgent;
  const ios = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /android/i.test(ua) && !/firefox|OculusBrowser/i.test(ua);
  // inside an app (Instagram, Facebook...) iPhone only allows AR for real browsers
  const inApp = Boolean(window.webkit && window.webkit.messageHandlers) && !/CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(ua);
  const rel = document.createElement("a").relList;
  const quickLook = ios && (inApp ? false : /CriOS\/|EdgiOS\/|FxiOS\/|GSA\/|DuckDuckGo\//.test(ua) || Boolean(rel && rel.supports && rel.supports("ar")));

  const url = (path) => new URL(path, location.href).href;

  // the link that starts the camera; resizing is off so the plate keeps its real size
  function href(slug, name) {
    if (quickLook) return url("models/" + slug + ".usdz") + "#allowsContentScaling=0";
    if (!android) return url("dish.html?model=" + slug);
    const q = new URLSearchParams({ mode: "ar_preferred", resizable: "false", disable_occlusion: "true", title: name || "Federico", file: url("models/" + slug + "-ar.glb") });
    // URLSearchParams writes spaces as "+", which Scene Viewer would show in the title
    return "intent://arvr.google.com/scene-viewer/1.2?" + q.toString().replace(/\+/g, "%20") +
      "#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=" +
      encodeURIComponent(url("dish.html?model=" + slug)) + ";end;";
  }

  function open(slug, name) {
    const a = document.createElement("a");
    a.href = href(slug, name);
    if (quickLook) { a.rel = "ar"; a.appendChild(document.createElement("img")); } // Safari needs the image to open the camera
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return { ready: quickLook || android, phone: ios || /android/i.test(ua), href, open };
})();
