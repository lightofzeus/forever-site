// Live server status in the navigation's top right corner: GET /api/status on the game server (public, read-only)
// every minute. Needs assets/config.js loaded first, and a <span class="nav-status" id="server-status"> in the page.
(() => {
  const api = (window.HEARTWOOD_API || "").replace(/\/+$/, ""), el = document.getElementById("server-status");
  if (!api || !el) return;
  const T = (window.HW && HW.t) || ((s, ...a) => s.replace(/\{(\d+)\}/g, (m, n) => a[n]));
  const text = el.querySelector("b"); el.hidden = false; let first = true;
  function show(state, word, title) { el.className = "nav-status " + state; text.textContent = word; el.title = title; }
  // Where a visitor came from, once per tab: " ref=from:<source>" after the page of the first call. The source is the
  // link's utm_source, else only the host name of the page that linked here, else "direct". Moves inside the site and the
  // sign-in and payment pages are no source. Nothing in here may stop the status light: any trouble means no source.
  const LIMIT = 80;   // the server keeps this many characters of ?page=
  function arrival(path) {
    try {
      const clean = s => String(s || "").toLowerCase().replace(/^www\./, "").replace(/[^a-z0-9._-]/g, "").slice(0, 40);
      let seen = null;
      try { seen = sessionStorage.getItem("hw-arrived"); sessionStorage.setItem("hw-arrived", "1"); } catch (e) {}
      if (seen) return "";
      let source = clean(new URLSearchParams(location.search).get("utm_source"));
      if (!source) {
        let host = ""; try { host = new URL(document.referrer).hostname.toLowerCase(); } catch (e) {}
        const own = [location.hostname, "heartwoodonlineforever.com", "www.heartwoodonlineforever.com", "hwo.taki887.online", "accounts.google.com", "checkout.stripe.com", "127.0.0.1", "localhost"];
        if (host && own.includes(host)) return "";
        source = clean(host) || "direct";
      }
      const mark = " ref=from:" + source;
      return path.length + mark.length <= LIMIT ? mark : "";
    } catch (e) { return ""; }
  }
  const from = arrival(location.pathname);
  async function check() {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000);
    try {
      const r = await fetch(api + "/api/status?page=" + encodeURIComponent(location.pathname + (first ? from : "")) + "&first=" + (first ? "1" : "0"), { signal: ctl.signal, cache: "no-store" }); const j = await r.json();
      if (!j.online) throw new Error("offline");
      show("online", T("online"), T("The game server is online"));
    } catch (e) { show("offline", T("offline"), T("The game server is offline, back soon")); }
    finally { clearTimeout(t); first = false; }
  }
  check(); setInterval(check, 60000);
})();
// Android download address: read from assets/android.json (the same file the sign-in page uses
// for its update prompt), so the pages cannot fall behind a new build. The address written in the pages is the fallback.
(() => {
  const links = document.querySelectorAll("a[data-android-apk]");
  if (!links.length) return;
  fetch("assets/android.json", { cache: "no-store" }).then(r => r.json()).then(j => {
    if (typeof j.apk === "string" && j.apk.startsWith("https://")) links.forEach(a => { a.href = j.apk; });
  }).catch(() => {});
})();
