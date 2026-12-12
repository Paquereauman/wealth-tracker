/* Stocks module — Interactive Brokers stock tracking.
   Relies on the globals from index.html: S, save, $, toast, fmtEur, fmtNum, parseNum, today, nativeGet, fxToEur. */
(function () {
"use strict";

/* ---------- Styles (injected once) ---------- */
function injectCss() {
  if (document.getElementById("bsCss")) return;
  const st = document.createElement("style");
  st.id = "bsCss";
  st.textContent = `
#bourse .bs-hero{background:linear-gradient(145deg,#1d1830 0%,#171326 35%,#12151d 100%);border:1px solid rgba(139,92,246,.28);box-shadow:0 20px 50px -20px rgba(139,92,246,.32),inset 0 1px 0 rgba(255,255,255,.06)}
#bourse .bs-hero::after{background:radial-gradient(circle,rgba(139,92,246,.3),transparent 65%)}
#bourse .bs-hero .hlabel{color:#b9a6ef}
#bourse .bs-hero .htotal{background:linear-gradient(90deg,#fff 0%,#ddd0ff 55%,#8b5cf6 100%);-webkit-background-clip:text;background-clip:text;color:transparent;font-size:36px}
.bs-day{font-size:12px;font-weight:600;text-align:right;line-height:1.35;color:var(--mut);max-width:52%}
.bs-day.up{color:var(--up)} .bs-day.down{color:var(--down)}
.bs-chart{margin-top:14px;background:var(--card);border:1px solid var(--line);border-radius:22px;padding:10px 6px 4px}
.bs-chart canvas{display:block;width:100%;height:150px}
.bs-nodata{margin-top:14px;padding:32px 18px;text-align:center;border-radius:22px;background:var(--card);border:1px solid var(--line);color:var(--mut);font-size:13px;line-height:1.5}
#bourse .asset{cursor:pointer;transition:transform .12s ease,border-color .2s ease}
#bourse .asset:active{transform:scale(.985)}
#bourse .bs-ico{border-radius:50%;font-size:14px;letter-spacing:.2px}
#bourse .bs-ico.long{font-size:12px}
#bourse .bs-nopos{padding:22px 16px;text-align:center;border-radius:20px;background:var(--card);border:1px dashed var(--line);color:var(--mut);font-size:13px}
#bourse .bs-add{margin-top:14px;margin-bottom:28px}
.bs-ovl{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-end;background:rgba(4,6,10,.62);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;pointer-events:none;transition:opacity .24s ease}
.bs-ovl.on{opacity:1;pointer-events:auto}
.bs-sheet{width:100%;max-height:92vh;overflow:auto;padding:10px 18px calc(20px + env(safe-area-inset-bottom));background:linear-gradient(180deg,#171b24,#10131a);border:1px solid var(--line);border-bottom:0;border-radius:28px 28px 0 0;box-shadow:0 -20px 60px rgba(0,0,0,.55);transform:translateY(102%);transition:transform .32s cubic-bezier(.2,.8,.2,1)}
.bs-ovl.on .bs-sheet{transform:none}
.bs-grab{width:40px;height:4px;border-radius:99px;background:var(--line);margin:0 auto 14px}
.bs-shead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:6px}
.bs-stitle{font-size:21px;font-weight:750;letter-spacing:-.3px;margin-top:2px}
.bs-x{width:38px;height:38px;flex:none;border-radius:50%;border:1px solid var(--line);background:rgba(255,255,255,.04);color:var(--txt);font-size:22px;line-height:1}
.bs-lab{display:block;margin-top:10px}
.bs-lab span{display:block;font-size:11.5px;color:var(--mut);text-transform:uppercase;letter-spacing:1px}
.bs-lab input,.bs-lab select{width:100%;margin-top:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:13px 14px;color:var(--txt);font-size:16px;font-family:inherit;outline:0;color-scheme:dark}
.bs-lab input:focus,.bs-lab select:focus{border-color:rgba(139,92,246,.65);box-shadow:0 0 0 3px rgba(139,92,246,.1)}
#bsTk{text-transform:uppercase;letter-spacing:.5px;font-weight:700}
.bs-row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bs-live{margin-top:10px;padding:12px 14px;border-radius:16px;background:rgba(139,92,246,.08);border:1px solid rgba(139,92,246,.22)}
.bs-live:empty{display:none}
.bs-sug{margin-top:8px;max-height:38vh;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
.bs-sug:empty{display:none}
.bs-shd{font-size:12px;color:var(--mut);padding:4px 2px;letter-spacing:.04em}
.bs-srow{display:flex;align-items:center;gap:12px;width:100%;text-align:left;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.035);border:1px solid rgba(255,255,255,.06);color:inherit;font:inherit;cursor:pointer}
.bs-srow:active{background:rgba(139,92,246,.14)}
.bs-stk{font-weight:800;min-width:64px;font-size:14px}
.bs-snm{flex:1;font-size:13px;line-height:1.25;overflow:hidden}
.bs-snm small{display:block;color:var(--mut);font-size:11px;margin-top:2px}
.bs-sty{font-size:10px;font-weight:700;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.08);color:var(--mut)}
.bs-sty.etf{background:rgba(139,92,246,.2);color:#c4b5fd}
.bs-lname{font-size:14px;font-weight:650}
.bs-lprice{font-size:12.5px;color:var(--mut);margin-top:3px}
.bs-mut{color:var(--mut);font-size:13px}
.bs-sheet .btn{margin-top:16px}
.bs-trade{margin-top:12px;padding:12px 14px 14px;border-radius:18px;background:var(--card);border:1px solid var(--line)}
.bs-trade[hidden]{display:none}
.bs-ttitle{font-size:14px;font-weight:700}
.bs-link{display:block;width:100%;margin-top:8px;border:0;background:none;color:var(--mut);font-family:inherit;font-size:13px;font-weight:600;padding:6px}
.bs-del{width:100%;margin-top:8px;border:0;border-radius:16px;padding:14px;font-family:inherit;font-size:14px;font-weight:700;background:rgba(255,90,110,.08);color:var(--down)}
.toast{z-index:70}`;
  document.head.appendChild(st);
}

/* ---------- Data and helpers ---------- */
const CURRENCIES = ["USD", "EUR", "HKD", "GBP", "CHF", "JPY", "CNY"];
let busy = false, sheetMode = "add", editTk = null, pending = null, tradeMode = "buy";
let quoteTimer = 0, quoteSeq = 0, oldOverflow = "", booted = false;
const norm = v => String(v == null ? "" : v).trim().toUpperCase();
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function initData() {
  if (typeof S === "undefined" || !S) return false;
  if (!Array.isArray(S.actions)) S.actions = [];
  if (!S.cours || typeof S.cours !== "object" || Array.isArray(S.cours)) S.cours = {};
  if (!Array.isArray(S.histBourse)) S.histBourse = [];
  return true;
}

function quoteOf(tk) {
  const k = norm(tk), raw = S && (S.cours[k] || S.cours[tk]);
  if (!raw) return null;
  const p = Number(raw.p), prev = Number(raw.prev);
  if (!(p > 0)) return null;
  return { p, prev: prev > 0 ? prev : null, dev: norm(raw.dev) || "USD", nom: raw.nom || k, date: raw.date || null };
}

/* ---------- Prices ---------- */
// Free public quote APIs, no key. Tried in order; the first that answers wins.
// 1. Tencent Finance (qt.gtimg.cn): reachable from mainland China, US tickers.
// 2. Yahoo Finance chart API: any market (AAPL, MC.PA, 0700.HK...).
// 3. Nasdaq.com quote API: US stocks and ETFs.
async function fromTencent(t) {
  const raw = String(await nativeGet("https://qt.gtimg.cn/q=us" + encodeURIComponent(t)));
  const f = raw.split("~");
  const p = parseFloat(f[3]), prev = parseFloat(f[4]);
  if (!(f.length > 40 && p > 0)) throw 0;
  const nom = /^[\x20-\x7e]+$/.test(f[46] || "") ? f[46] : t;
  return { p, prev: prev > 0 ? prev : null, dev: (f[35] || "USD").trim() || "USD", nom };
}
async function fromYahoo(t) {
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    try {
      const j = JSON.parse(await nativeGet("https://" + host + "/v8/finance/chart/" + encodeURIComponent(t) + "?range=5d&interval=1d"));
      const meta = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
      const p = Number(meta && meta.regularMarketPrice);
      if (meta && p > 0) {
        const prev = Number(meta.chartPreviousClose);
        const pence = meta.currency === "GBp" || meta.currency === "GBX", k = pence ? 100 : 1;
        return { p: p / k, prev: prev > 0 ? prev / k : null, dev: pence ? "GBP" : norm(meta.currency) || "USD", nom: meta.longName || meta.shortName || t };
      }
    } catch (e) { /* next host */ }
  }
  throw 0;
}
async function fromNasdaq(t) {
  for (const cls of ["stocks", "etf"]) {
    try {
      const j = JSON.parse(await nativeGet("https://api.nasdaq.com/api/quote/" + encodeURIComponent(t) + "/info?assetclass=" + cls));
      const d = j && j.data, pd = d && d.primaryData;
      const p = pd && parseFloat(String(pd.lastSalePrice).replace(/[$,]/g, ""));
      if (p > 0) {
        const ch = parseFloat(String(pd.netChange).replace(/[$,+]/g, ""));
        return { p, prev: isFinite(ch) ? p - ch : null, dev: "USD", nom: d.companyName || t };
      }
    } catch (e) { /* next class */ }
  }
  throw 0;
}

// Search by name or ticker: stocks and ETFs on every market (Yahoo), US fallback (Nasdaq).
async function searchTickers(q) {
  const out = [];
  for (const host of ["query1.finance.yahoo.com", "query2.finance.yahoo.com"]) {
    try {
      const j = JSON.parse(await nativeGet("https://" + host + "/v1/finance/search?q=" + encodeURIComponent(q) + "&quotesCount=8&newsCount=0"));
      (j.quotes || []).forEach(x => {
        if (x.symbol && /^(EQUITY|ETF|MUTUALFUND)$/.test(x.quoteType))
          out.push({ s: x.symbol, n: x.longname || x.shortname || x.symbol, type: x.quoteType === "EQUITY" ? "Stock" : x.quoteType === "ETF" ? "ETF" : "Fund", ex: x.exchDisp || x.exchange || "" });
      });
      if (out.length) return out;
    } catch (e) { /* next host */ }
  }
  try {
    const j = JSON.parse(await nativeGet("https://api.nasdaq.com/api/autocomplete/slookup/10?search=" + encodeURIComponent(q)));
    ((j && j.data) || []).forEach(x => {
      if (x.symbol) out.push({ s: x.symbol, n: x.name || x.symbol, type: /etf/i.test(x.asset) ? "ETF" : "Stock", ex: x.exchange || "US" });
    });
  } catch (e) { /* nothing */ }
  return out;
}

// Shown when the search field is empty. UCITS versions are the ones IB sells to EU residents.
const POPULAR_ETFS = [
  { s: "VOO", n: "Vanguard S&P 500", ex: "US" }, { s: "QQQ", n: "Invesco Nasdaq 100", ex: "US" },
  { s: "VTI", n: "Vanguard Total Stock Market", ex: "US" }, { s: "CSPX.L", n: "iShares Core S&P 500 (Acc)", ex: "London" },
  { s: "VUAA.L", n: "Vanguard S&P 500 (Acc)", ex: "London" }, { s: "IWDA.AS", n: "iShares Core MSCI World (Acc)", ex: "Amsterdam" },
  { s: "CW8.PA", n: "Amundi MSCI World", ex: "Paris" }, { s: "EQQQ.L", n: "Invesco Nasdaq 100 UCITS", ex: "London" }
];

async function getQuote(tk) {
  const t = norm(tk);
  if (!t) throw new Error("Empty ticker");
  const us = !t.includes(".");
  const sources = us ? [fromTencent, fromYahoo, fromNasdaq] : [fromYahoo];
  for (const src of sources) {
    try { const q = await src(t); q.date = new Date().toISOString(); return q; }
    catch (e) { /* next source */ }
  }
  throw new Error("Price not found");
}

/* ---------- Calculations ---------- */
function valueEur() {
  try {
    if (typeof S === "undefined" || !S || !Array.isArray(S.actions)) return 0;
    return S.actions.reduce((sum, a) => {
      const q = quoteOf(a.tk), qte = Number(a.qte) || 0, dev = norm((q && q.dev) || a.dev || "USD");
      return sum + qte * (q ? q.p : Number(a.pru) || 0) * (Number(fxToEur(dev)) || 0);
    }, 0);
  } catch (e) { return 0; }
}

function investiEur() {
  try {
    if (typeof S === "undefined" || !S || !Array.isArray(S.actions)) return 0;
    return S.actions.reduce((sum, a) => sum + (Number(a.qte) || 0) * (Number(a.pru) || 0) * (Number(fxToEur(norm(a.dev) || "USD")) || 0), 0);
  } catch (e) { return 0; }
}

function pushToday() {
  try {
    if (typeof S === "undefined" || !S || !Array.isArray(S.actions) || !S.actions.length) return;
    if (!Array.isArray(S.histBourse)) S.histBourse = [];
    const d = today(), r2 = v => Math.round(v * 100) / 100;
    S.histBourse = S.histBourse.filter(p => p && p.date !== d);
    S.histBourse.push({ date: d, valeur: r2(valueEur()), investi: r2(investiEur()) });
    S.histBourse.sort((a, b) => String(a.date).localeCompare(String(b.date)));
    save();
  } catch (e) { /* silent save */ }
}

/* ---------- Refresh ---------- */
async function refresh() {
  try {
    if (!initData() || busy) return;
    busy = true;
    const btn = $("bsRefresh"); if (btn) btn.classList.add("spin");
    try {
      await Promise.all(S.actions.map(async a => {
        const tk = norm(a.tk);
        try {
          const q = await getQuote(tk);
          S.cours[tk] = { p: q.p, prev: q.prev, dev: q.dev, nom: q.nom, date: new Date().toISOString() };
          if (!a.nom || a.nom === a.tk || a.nom === tk) a.nom = q.nom;
        } catch (e) { /* keep the cache */ }
      }));
      pushToday(); save();
      if (visible()) render();
    } finally { busy = false; if (btn) btn.classList.remove("spin"); }
  } catch (e) { busy = false; }
}

/* ---------- Chart ---------- */
function historyPoints() {
  try {
    const map = new Map();
    (S.histBourse || []).forEach(p => {
      const d = String(p && p.date || ""), valeur = Number(p && p.valeur);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !isFinite(valeur)) return;
      const inv = p.investi == null || p.investi === "" ? null : Number(p.investi);
      map.set(d, { date: d, valeur, investi: inv != null && isFinite(inv) ? inv : null });
    });
    return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
  } catch (e) { return []; }
}

function dayLabel(d) {
  const dt = new Date(String(d) + "T12:00:00");
  return isNaN(dt) ? String(d) : dt.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

function drawChart() {
  try {
    const c = $("bsChart"), pts = historyPoints();
    if (!c || pts.length < 2) return;
    const w = c.clientWidth; if (!w) return;
    const H = 150, dpr = window.devicePixelRatio || 1;
    c.width = Math.round(w * dpr); c.height = Math.round(H * dpr);
    const x = c.getContext("2d"); if (!x) return;
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, H);
    const L = 10, R = 10, T = 12, B = 22, invs = pts.filter(p => p.investi != null).map(p => p.investi);
    let mn = Math.min(...pts.map(p => p.valeur), ...invs), mx = Math.max(...pts.map(p => p.valeur), ...invs);
    if (!isFinite(mn) || !isFinite(mx)) { mn = 0; mx = 1; }
    const gap = mx - mn || Math.max(Math.abs(mx), 1) * .1;
    mn -= gap * .15; mx += gap * .15;
    const X = i => L + (w - L - R) * i / (pts.length - 1), Y = v => T + (mx - v) / (mx - mn) * (H - T - B);
    x.strokeStyle = "rgba(255,255,255,.05)"; x.lineWidth = 1; x.setLineDash([3, 5]);
    for (let i = 0; i < 3; i++) { const y = T + (H - T - B) * i / 2; x.beginPath(); x.moveTo(L, y); x.lineTo(w - R, y); x.stroke(); }
    x.setLineDash([]);
    // Invested: grey dashed line
    const ip = pts.map((p, i) => [i, p.investi]).filter(p => p[1] != null);
    if (ip.length > 1) {
      x.beginPath(); ip.forEach(([i, v], k) => k ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)));
      x.strokeStyle = "#7d8496"; x.lineWidth = 1.6; x.setLineDash([5, 4]); x.stroke(); x.setLineDash([]);
    }
    // Value: gradient area + purple curve
    const g = x.createLinearGradient(0, T, 0, H - B);
    g.addColorStop(0, "rgba(139,92,246,.38)"); g.addColorStop(1, "rgba(139,92,246,0)");
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(X(i), Y(p.valeur)) : x.moveTo(X(i), Y(p.valeur)));
    x.lineTo(X(pts.length - 1), H - B); x.lineTo(X(0), H - B); x.closePath(); x.fillStyle = g; x.fill();
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(X(i), Y(p.valeur)) : x.moveTo(X(i), Y(p.valeur)));
    x.strokeStyle = "#8b5cf6"; x.lineWidth = 2.2; x.lineJoin = x.lineCap = "round"; x.stroke();
    // Two dates at the bottom
    x.fillStyle = "#5c6578"; x.font = "11px -apple-system,Roboto,sans-serif"; x.textBaseline = "top";
    x.textAlign = "left"; x.fillText(dayLabel(pts[0].date), L, H - 16);
    x.textAlign = "right"; x.fillText(dayLabel(pts[pts.length - 1].date), w - R, H - 16);
  } catch (e) { /* canvas unavailable */ }
}

/* ---------- Page rendering ---------- */
function iconText(tk) {
  const clean = String(tk).split(".")[0].replace(/[^A-Z0-9]/g, "");
  return (clean || String(tk).replace(/[^A-Z0-9]/g, "") || "?").slice(0, 4);
}

function iconGradient(tk) {
  let h = 0; for (const c of String(tk)) h = (h * 31 + c.charCodeAt(0)) % 360;
  return "linear-gradient(135deg,hsl(" + h + ",72%,48%),hsl(" + ((h + 38) % 360) + ",75%,62%))";
}

function render() {
  try {
    injectCss();
    if (!initData()) return;
    const sec = $("bourse"); if (!sec) return;
    const rows = S.actions.map(a => {
      const tk = norm(a.tk), q = quoteOf(tk), qte = Number(a.qte) || 0, pru = Number(a.pru) || 0;
      const dev = norm((q && q.dev) || a.dev || "USD"), fx = Number(fxToEur(dev)) || 0, p = q ? q.p : pru;
      return { a, tk, q, qte, pru, dev, fx, p, val: qte * p * fx, pct: q && pru > 0 ? (q.p - pru) / pru * 100 : null };
    }).sort((x, y) => y.val - x.val);
    const v = valueEur(), inv = investiEur(), diff = v - inv;
    const dir = diff > 0.005 ? "up" : diff < -0.005 ? "down" : "flat";
    const pct = inv > 0 ? diff / inv * 100 : 0, pos = diff > 0.005;
    const pill = (dir === "up" ? "▲ +" : dir === "down" ? "▼ " : "") + fmtEur(diff, 0) + " · " + (pos ? "+" : "") + fmtNum(pct, 1) + " %";
    let day = 0, hasPrev = false;
    rows.forEach(r => { if (r.q && r.q.prev > 0) { day += r.qte * (r.q.p - r.q.prev) * r.fx; hasPrev = true; } });
    const dUp = day > 0, dDown = day < 0;
    const dayTxt = hasPrev ? (dUp ? "+" : "") + fmtEur(day, 2) + " today" : "Daily change unavailable";
    const positions = rows.length ? rows.map(r => {
      const letters = iconText(r.tk);
      const pl = r.pct == null ? '<span style="color:var(--mut)">—</span>'
        : '<span style="color:var(--' + (r.pct >= 0 ? "up" : "down") + ')">' + (r.pct >= 0 ? "+" : "") + fmtNum(r.pct, 1) + " %</span>";
      return `<div class="asset" data-tk="${esc(r.tk)}">
        <div class="ico bs-ico${letters.length > 2 ? " long" : ""}" style="background:${iconGradient(r.tk)}">${esc(letters)}</div>
        <div class="ainfo"><div class="aname">${esc(r.a.nom || r.tk)}</div>
          <div class="asub">${fmtNum(r.qte, 4)} × ${fmtNum(r.p, 2)} ${esc(r.dev)}</div></div>
        <div class="aval"><b>${fmtEur(r.val, 0)}</b>${pl}</div></div>`;
    }).join("") : '<div class="bs-nopos">No position yet.</div>';
    const chart = historyPoints().length >= 2
      ? '<div class="bs-chart"><canvas id="bsChart" aria-label="Portfolio trend"></canvas></div>'
      : '<div class="bs-nodata">The chart fills in every day you open the app.</div>';
    sec.innerHTML = `
      <div class="top">
        <div><div class="hello">Interactive Brokers</div><div class="title">Stocks</div></div>
        <button class="iconbtn" id="bsRefresh" aria-label="Refresh">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/></svg>
        </button>
      </div>
      <div class="hero bs-hero">
        <div class="hlabel">Portfolio value</div>
        <div class="htotal">${fmtEur(v, 0)}</div>
        <div class="hcny">Invested ${fmtEur(inv, 0)}</div>
        <div class="hrow"><span class="pill ${dir}">${pill}</span>
          <div class="bs-day ${dUp ? "up" : dDown ? "down" : ""}">${dayTxt}</div></div>
      </div>
      ${chart}
      <div class="sec"><h2>My positions</h2><span>${rows.length} stock${rows.length > 1 ? "s" : ""}</span></div>
      <div class="list">${positions}</div>
      <button class="btn bs-add" id="bsAdd">+ Add a stock</button>`;
    sec.onclick = onSectionClick;
    requestAnimationFrame(drawChart);
  } catch (e) { /* silent display */ }
}

function visible() {
  const el = $("bourse");
  return !!el && !document.hidden && !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
}

function onSectionClick(e) {
  if (e.target.closest("#bsRefresh")) { refresh(); return; }
  if (e.target.closest("#bsAdd")) { openSheet(); return; }
  const card = e.target.closest("[data-tk]");
  if (card) openSheet(card.dataset.tk);
}

/* ---------- Detail sheet ---------- */
function buildSheet() {
  if (document.getElementById("bsOvl")) return;
  const ovl = document.createElement("div");
  ovl.id = "bsOvl"; ovl.className = "bs-ovl"; ovl.setAttribute("aria-hidden", "true");
  ovl.innerHTML = `
    <div class="bs-sheet" role="dialog" aria-modal="true" aria-labelledby="bsStitle">
      <div class="bs-grab"></div>
      <div class="bs-shead"><div><div class="hello">Position</div><div class="bs-stitle" id="bsStitle">New stock</div></div>
        <button class="bs-x" id="bsX" aria-label="Close">×</button></div>
      <label class="bs-lab"><span>Stock or ETF</span><input id="bsTk" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Name or ticker: Apple, S&amp;P 500, CSPX…"></label>
      <div class="bs-sug" id="bsSug"></div>
      <div class="bs-live" id="bsLive"></div>
      <div class="bs-row2">
        <label class="bs-lab"><span>Quantity</span><input id="bsQte" type="text" inputmode="decimal" placeholder="0"></label>
        <label class="bs-lab"><span>Average price</span><input id="bsPru" type="text" inputmode="decimal" placeholder="0"></label>
      </div>
      <label class="bs-lab"><span>Currency</span><select id="bsDev">${CURRENCIES.map(c => `<option value="${c}">${c}</option>`).join("")}</select></label>
      <button class="btn" id="bsSave">Save</button>
      <div id="bsEditActions" hidden>
        <div class="bs-row2" style="margin-top:8px">
          <button class="btn ghost" id="bsBuy">Buy more</button>
          <button class="btn ghost" id="bsSell">Sell</button>
        </div>
        <button class="bs-del" id="bsDel">Delete</button>
      </div>
      <div class="bs-trade" id="bsTrade" hidden>
        <div class="bs-ttitle" id="bsTradeTitle">Buy more</div>
        <div class="bs-row2">
          <label class="bs-lab"><span>Quantity</span><input id="bsTQte" type="text" inputmode="decimal" placeholder="0"></label>
          <label class="bs-lab" id="bsTPriceWrap"><span>Price</span><input id="bsTPrice" type="text" inputmode="decimal" placeholder="0"></label>
        </div>
        <button class="btn" id="bsTradeOk">Confirm</button>
        <button class="bs-link" id="bsTradeCancel">Cancel</button>
      </div>
    </div>`;
  document.body.appendChild(ovl);
  ovl.addEventListener("click", e => { if (e.target === ovl) closeSheet(); });
  $("bsX").onclick = closeSheet; $("bsSave").onclick = saveSheet;
  $("bsBuy").onclick = () => openTrade("buy"); $("bsSell").onclick = () => openTrade("sell");
  $("bsDel").onclick = deleteAction; $("bsTradeOk").onclick = confirmTrade;
  $("bsTradeCancel").onclick = () => { $("bsTrade").hidden = true; };
  $("bsTk").addEventListener("input", onTickerInput);
  $("bsSug").addEventListener("click", e => { const b = e.target.closest(".bs-srow"); if (b) pickSuggestion(b.dataset.s); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("bsOvl").classList.contains("on")) closeSheet(); });
}

let sugTimer = 0, sugSeq = 0;
function sugRow(x) {
  return `<button type="button" class="bs-srow" data-s="${esc(x.s)}"><span class="bs-stk">${esc(x.s)}</span>
    <span class="bs-snm">${esc(x.n)}<small>${esc(x.ex || "")}</small></span>${x.type ? `<span class="bs-sty ${x.type === "ETF" ? "etf" : ""}">${esc(x.type)}</span>` : ""}</button>`;
}
function showPopular() {
  const el = $("bsSug"); if (!el) return;
  el.innerHTML = '<div class="bs-shd">Popular ETFs</div>' + POPULAR_ETFS.map(x => sugRow(Object.assign({ type: "ETF" }, x))).join("");
}
function pickSuggestion(sym) {
  $("bsTk").value = sym; $("bsSug").innerHTML = ""; sugSeq++;
  clearTimeout(quoteTimer); previewQuote(norm(sym));
}
function onTickerInput(e) {
  const raw = e.target.value, txt = raw.trim();
  pending = null; clearTimeout(quoteTimer); clearTimeout(sugTimer);
  if (!txt) { $("bsLive").innerHTML = ""; showPopular(); return; }
  const tk = norm(txt);
  if (/^[A-Z0-9.\-=^]{1,15}$/.test(tk)) quoteTimer = setTimeout(() => previewQuote(tk), 600);
  else $("bsLive").innerHTML = "";
  sugTimer = setTimeout(async () => {
    const seq = ++sugSeq, el = $("bsSug");
    el.innerHTML = '<div class="bs-shd">Searching…</div>';
    const res = await searchTickers(txt);
    if (seq !== sugSeq) return;
    el.innerHTML = res.length ? res.map(sugRow).join("") : '<div class="bs-shd">No match. For London, Amsterdam or Paris add .L, .AS or .PA</div>';
  }, 400);
}

function showLive(q) {
  const el = $("bsLive");
  if (!el || !q) { if (el) el.innerHTML = ""; return; }
  const d = q.prev > 0 ? q.p - q.prev : null;
  el.innerHTML = `<div class="bs-lname">${esc(q.nom || "")}</div>
    <div class="bs-lprice">${fmtNum(q.p, 2)} ${esc(q.dev || "")}${d == null ? "" : ` <span style="color:var(--${d >= 0 ? "up" : "down"})">${d >= 0 ? "+" : ""}${fmtNum(d, 2)}</span>`}</div>`;
}

async function previewQuote(tk) {
  const seq = ++quoteSeq, el = $("bsLive");
  if (el) el.innerHTML = '<div class="bs-mut">Looking up price…</div>';
  try {
    const q = await getQuote(tk);
    if (seq !== quoteSeq) return;
    pending = Object.assign({}, q, { tk });
    showLive(pending);
    const sel = $("bsDev"), dev = norm(q.dev);
    if (sel && [...sel.options].some(o => o.value === dev)) sel.value = dev;
  } catch (e) {
    if (seq !== quoteSeq) return;
    pending = null;
    if (el) el.innerHTML = '<div class="bs-mut">Price not found — check the ticker.</div>';
  }
}

function openSheet(tk) {
  try {
    if (!initData()) return;
    injectCss(); buildSheet();
    const key = tk ? norm(tk) : "", a = key ? S.actions.find(x => norm(x.tk) === key) : null;
    sheetMode = a ? "edit" : "add"; editTk = a ? norm(a.tk) : null;
    const q = a ? quoteOf(a.tk) : null;
    pending = q ? Object.assign({}, q, { tk: norm(a.tk) }) : null;
    $("bsStitle").textContent = a ? "Edit " + norm(a.tk) : "New stock";
    $("bsTk").value = a ? norm(a.tk) : "";
    $("bsQte").value = a ? String(a.qte) : "";
    $("bsPru").value = a ? String(a.pru) : "";
    $("bsDev").value = a && CURRENCIES.includes(norm(a.dev)) ? norm(a.dev) : "USD";
    $("bsEditActions").hidden = !a; $("bsTrade").hidden = true;
    if (q) showLive(pending); else $("bsLive").innerHTML = "";
    if (a) $("bsSug").innerHTML = ""; else showPopular();
    const ovl = $("bsOvl");
    if (!ovl.classList.contains("on")) oldOverflow = document.body.style.overflow;
    ovl.classList.add("on"); ovl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (!a) setTimeout(() => { if (sheetMode === "add") $("bsTk").focus(); }, 300);
  } catch (e) { toast("Could not open the detail sheet"); }
}

function closeSheet() {
  const ovl = $("bsOvl");
  if (!ovl || !ovl.classList.contains("on")) return;
  ovl.classList.remove("on"); ovl.setAttribute("aria-hidden", "true");
  document.body.style.overflow = oldOverflow;
  clearTimeout(quoteTimer); quoteSeq++;
  $("bsTrade").hidden = true;
}

function currentAction() {
  return sheetMode === "edit" && editTk ? S.actions.find(a => norm(a.tk) === editTk) || null : null;
}

function saveSheet() {
  try {
    const tk = norm($("bsTk").value), qte = parseNum($("bsQte").value), pru = parseNum($("bsPru").value);
    const dev = $("bsDev").value || "USD";
    if (!/^[A-Z0-9.\-=^]{1,15}$/.test(tk)) return toast("Invalid ticker");
    if (!(qte > 0)) return toast("Invalid quantity");
    if (!(pru > 0)) return toast("Invalid purchase price");
    if (sheetMode === "add") {
      if (S.actions.some(x => norm(x.tk) === tk)) return toast("This stock is already in the portfolio");
      S.actions.push({ tk, nom: (pending && pending.tk === tk && pending.nom) || tk, qte, pru, dev });
    } else {
      const a = currentAction();
      if (!a) return closeSheet();
      if (tk !== editTk && S.actions.some(x => norm(x.tk) === tk)) return toast("This ticker already exists");
      if (tk !== editTk) { delete S.cours[editTk]; delete S.cours[a.tk]; a.tk = tk; }
      a.qte = qte; a.pru = pru; a.dev = dev;
      if (pending && pending.tk === tk) a.nom = pending.nom || a.nom || tk;
      else if (tk !== editTk || !a.nom) a.nom = tk;
    }
    if (pending && pending.tk === tk)
      S.cours[tk] = { p: pending.p, prev: pending.prev, dev: pending.dev, nom: pending.nom || tk, date: new Date().toISOString() };
    const msg = sheetMode === "add" ? "Stock added" : "Position updated";
    pushToday(); save(); closeSheet(); render(); toast(msg);
  } catch (e) { toast("Could not save"); }
}

function openTrade(mode) {
  const a = currentAction(); if (!a) return;
  tradeMode = mode;
  const q = quoteOf(a.tk);
  $("bsTradeTitle").textContent = mode === "buy" ? "Buy more" : "Sell";
  $("bsTPriceWrap").hidden = mode !== "buy";
  $("bsTQte").value = "";
  $("bsTPrice").value = mode === "buy" ? String(q ? q.p : a.pru) : "";
  $("bsTradeOk").textContent = mode === "buy" ? "Confirm purchase" : "Confirm sale";
  $("bsTrade").hidden = false;
  setTimeout(() => $("bsTQte").focus(), 60);
}

function confirmTrade() {
  try {
    const a = currentAction(); if (!a) return;
    const qte = parseNum($("bsTQte").value);
    if (!(qte > 0)) return toast("Invalid quantity");
    if (tradeMode === "buy") {
      const prix = parseNum($("bsTPrice").value);
      if (!(prix > 0)) return toast("Invalid price");
      const total = a.qte * a.pru + qte * prix;
      a.qte = Math.round((a.qte + qte) * 1e6) / 1e6;
      a.pru = Math.round(total / a.qte * 1e4) / 1e4;
    } else {
      if (qte > a.qte + 1e-9) return toast("Quantity exceeds position");
      a.qte = Math.round((a.qte - qte) * 1e6) / 1e6;
      if (a.qte <= 0) { S.actions = S.actions.filter(x => x !== a); delete S.cours[norm(a.tk)]; }
    }
    pushToday(); save(); closeSheet(); render();
    toast(tradeMode === "buy" ? "Purchase recorded" : "Sale recorded");
  } catch (e) { toast("Operation failed"); }
}

function deleteAction() {
  const a = currentAction(); if (!a) return;
  if (!confirm("Remove " + a.tk + " from the portfolio?")) return;
  S.actions = S.actions.filter(x => x !== a);
  delete S.cours[norm(a.tk)];
  pushToday(); save(); closeSheet(); render(); toast("Stock removed");
}

/* ---------- Initialization ---------- */
window.Bourse = { refresh, valueEur, investiEur, render, pushToday };

function boot() {
  if (booted) return;
  try {
    injectCss();
    if (typeof S === "undefined") return;
    const sec = $("bourse");
    if (sec) {
      initData(); buildSheet(); sec.onclick = onSectionClick;
      pushToday(); save();
      if (visible()) render();
    }
    booted = true;
  } catch (e) { /* the app provides the globals */ }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();
window.addEventListener("load", boot);
let resizeT = 0;
window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(drawChart, 120); });
document.addEventListener("visibilitychange", () => { if (!document.hidden) drawChart(); });
})();
