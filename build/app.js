/* ============================================================================
   Dataverse repository explorer — one offline HTML file.
   Part 1: data, language, formatting, small statistics
   ========================================================================== */
(function () {
"use strict";
var ERRORS = [];
window.addEventListener("error", function (e) { ERRORS.push(String(e.message)); });

var D = JSON.parse(document.getElementById("dv-data").textContent);
var META = D.meta, INST = D.installations, PEER = D.peers, EGY = D.egypt, MNET = D.network_monthly;
var BYC = D.by_country, BYK = D.by_continent;

var LS = window.localStorage;
function lsGet(k, d) { try { var v = LS.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
function lsSet(k, v) { try { LS.setItem(k, v); } catch (e) {} }
var DEFLANG = lsGet("dv.deflang", "ar") === "en" ? "en" : "ar";
var LANG = lsGet("dv.lang", DEFLANG) === "en" ? "en" : "ar";
function isAr() { return LANG === "ar"; }
function t(a, b) { return LANG === "ar" ? a : b; }
function el(id) { return document.getElementById(id); }
function esc(s) {
  return String(s === null || s === undefined ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function nd(s) { return '<bdi class="nd">' + s + "</bdi>"; }

/* numbers: always Latin digits so they paste into Excel cleanly in both languages */
function fmt(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  if (dec === undefined) dec = 0;
  return Number(v).toFixed(dec);
}
function fmtN(v) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
function sgn(v, dec) {
  if (v === null || v === undefined || !isFinite(v)) return "—";
  return (v > 0 ? "+" : "") + fmt(v, dec === undefined ? 1 : dec);
}
function pct(v, dec) { return v === null || v === undefined || !isFinite(v) ? "—" : fmt(v, dec === undefined ? 1 : dec) + "%"; }

/* ---------- statistics ---------- */
function median(a) {
  var b = a.filter(function (x) { return typeof x === "number" && isFinite(x); }).sort(function (x, y) { return x - y; });
  if (!b.length) return null;
  var m = Math.floor(b.length / 2);
  return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2;
}
function mean(a) {
  var b = a.filter(function (x) { return typeof x === "number" && isFinite(x); });
  if (!b.length) return null;
  return b.reduce(function (s, x) { return s + x; }, 0) / b.length;
}
function pearson(pairs) {
  var p = pairs.filter(function (q) { return isFinite(q[0]) && isFinite(q[1]); });
  var n = p.length;
  if (n < 3) return null;
  var mx = mean(p.map(function (q) { return q[0]; })), my = mean(p.map(function (q) { return q[1]; }));
  var sx = 0, sy = 0, sxy = 0;
  p.forEach(function (q) { var a = q[0] - mx, b = q[1] - my; sx += a * a; sy += b * b; sxy += a * b; });
  if (!sx || !sy) return null;
  return sxy / Math.sqrt(sx * sy);
}
function hhi(vals) {           /* Herfindahl index on shares, 0..1 */
  var tot = vals.reduce(function (s, v) { return s + v; }, 0);
  if (!tot) return null;
  return vals.reduce(function (s, v) { var sh = v / tot; return s + sh * sh; }, 0);
}

/* ---------- data helpers ---------- */
function measured() { return INST.filter(function (x) { return x.ds !== null; }); }
function live() { return INST.filter(function (x) { return x.ds_src === "api"; }); }
function dsTotal(list) { return (list || INST).reduce(function (s, x) { return s + (x.ds || 0); }, 0); }
function sumDs() { return dsTotal(measured()); }
function sumFiles() { return measured().reduce(function (s, x) { return s + (x.files || 0); }, 0); }
function byCountry() {
  var out = {};
  INST.forEach(function (x) {
    var o = out[x.country] || (out[x.country] = { n: 0, ds: 0, measured: 0, eg: 0, list: [] });
    o.n++; o.list.push(x);
    if (x.ds !== null) { o.ds += x.ds; o.measured++; }
    o.eg += (x.by_country && x.by_country.Egypt) || 0;
  });
  return out;
}
function byContinent() {
  var out = {};
  INST.forEach(function (x) {
    var o = out[x.continent] || (out[x.continent] = { n: 0, ds: 0, measured: 0, eg: 0 });
    o.n++;
    if (x.ds !== null) { o.ds += x.ds; o.measured++; }
    o.eg += (x.by_country && x.by_country.Egypt) || 0;
  });
  return out;
}
var CN = byCountry(), CK = byContinent();

/* network monthly series */
function mval(ym) { for (var i = 0; i < MNET.length; i++) if (MNET[i][0] === ym) return MNET[i][1]; return null; }
function myears() { var s = {}; MNET.forEach(function (p) { s[p[0].slice(0, 4)] = 1; }); return Object.keys(s).sort(); }
function atYear(ym, year) {
  var best = null;
  MNET.forEach(function (p) { if (p[0].slice(0, 4) === String(year) && p[0] <= ym) best = p; });
  return best;
}
function yearEnd(year) {
  var best = null;
  MNET.forEach(function (p) { if (p[0].slice(0, 4) <= String(year)) best = p; });
  return best;
}
function lastMonth() { return MNET[MNET.length - 1]; }
function prevYearMonth(ym) {
  var y = Number(ym.slice(0, 4)) - 1, m = ym.slice(5, 7);
  var target = y + "-" + m;
  var best = null;
  MNET.forEach(function (p) { if (p[0] <= target) best = p; });
  return best;
}
/* installations per launch year, cumulative */
function launches() {
  var y = {};
  INST.forEach(function (x) { y[x.since] = (y[x.since] || 0) + 1; });
  var ys = Object.keys(y).map(Number).sort(function (a, b) { return a - b; });
  var out = [], cum = 0;
  ys.forEach(function (k) { cum += y[k]; out.push([k, y[k], cum]); });
  return out;
}
/* Egypt dataset records */
var EROWS = EGY.rows;
function egOnly(r) { return r.n_countries <= 1; }
function egGlobal(r) { return r.n_countries >= 10; }

/* peer totals */
function peerTotal(c) { return (PEER[c] || {}).total || 0; }
function peerHolders(c) { return (PEER[c] || {}).holders || 0; }

/* level shifts: a single-month jump far larger than a repository's own size is a
   re-count (migration or backfill), not deposits. Detected, counted, and removed
   from growth, but the level itself is kept as published. */
function shiftsOf(ms) {
  var out = [], prev = null;
  ms.forEach(function (p) {
    if (prev !== null) {
      var inc = p[1] - prev[1];
      if (inc > Math.max(200, 0.3 * prev[1])) out.push([p[0], inc]);
    }
    prev = p;
  });
  return out;
}
var SHIFTS = (function () {
  var tot = {};
  INST.forEach(function (x) {
    if (!x.monthly) return;
    shiftsOf(x.monthly).forEach(function (s) { tot[s[0]] = (tot[s[0]] || 0) + s[1]; });
  });
  return tot;
})();
function shiftSum(ym) {
  var s = 0;
  Object.keys(SHIFTS).forEach(function (m) { if (m <= ym) s += SHIFTS[m]; });
  return s;
}
function rawAt(ym) {
  var v = null;
  MNET.forEach(function (p) { if (p[0] <= ym) v = p[1]; });
  return v;
}
function adjAt(ym) { var r = rawAt(ym); return r === null ? null : r - shiftSum(ym); }
function shiftTotal() { return Object.keys(SHIFTS).reduce(function (s, m) { return s + SHIFTS[m]; }, 0); }
function bigShifts(n) {
  return Object.keys(SHIFTS).map(function (m) { return [m, SHIFTS[m]]; })
    .sort(function (a, b) { return b[1] - a[1]; }).slice(0, n || 5);
}

/* ============================================================================
   Part 2: charts (hand-written SVG, no libraries) and block helpers
   ========================================================================== */
function niceTicks(min, max, count) {
  var span = max - min;
  if (span <= 0) span = Math.abs(max) || 1;
  var step = Math.pow(10, Math.floor(Math.log(span / count) / Math.LN10));
  var err = (span / count) / step;
  if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
  var out = [], v = Math.ceil(min / step) * step;
  for (; v <= max + step * 0.001; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
}
function svgLine(lines, opts) {
  opts = opts || {};
  var W = 940, H = opts.height || 330, ml = 58, mr = 18, mt = 14, mb = 34;
  var y0 = opts.y0, y1 = opts.y1, dec = opts.dec === undefined ? 0 : opts.dec;
  var all = [];
  lines.forEach(function (L) { L.pts.forEach(function (p) { if (p[1] !== null) all.push(p[1]); }); });
  if (!all.length) return '<div class="note">' + t("لا توجد بيانات للرسم.", "No data to plot.") + "</div>";
  var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  var pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.08 || 1;
  lo = Math.max(0, lo - pad); hi = hi + pad;
  var ticks = niceTicks(lo, hi, 5);
  lo = Math.min(lo, ticks[0]); hi = Math.max(hi, ticks[ticks.length - 1]);
  function X(y) { return ml + ((y - y0) / (y1 - y0)) * (W - ml - mr); }
  function Y(v) { return mt + (1 - (v - lo) / (hi - lo)) * (H - mt - mb); }
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  ticks.forEach(function (v) {
    s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="#e4e9ec" stroke-width="1"/>';
    s += '<text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#5a6a76">' + fmtN(v) + "</text>";
  });
  var steps = [1, 2, 5, 10, 20, 25, 50], step = steps[steps.length - 1];
  for (var si = 0; si < steps.length; si++) { if ((y1 - y0) / steps[si] <= 8) { step = steps[si]; break; } }
  for (var yy = y0; yy <= y1; yy += step) {
    s += '<text x="' + X(yy).toFixed(1) + '" y="' + (H - mb + 18) + '" text-anchor="middle" font-size="11" fill="#5a6a76">' + yy + "</text>";
  }
  lines.forEach(function (L) {
    var d = "", open = false;
    L.pts.forEach(function (p) {
      if (p[1] === null) { open = false; return; }
      d += (open ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1) + " ";
      open = true;
    });
    s += '<path d="' + d + '" fill="none" stroke="' + L.color + '" stroke-width="' + (L.width || 2.2) + '"' +
      (L.dash ? ' stroke-dasharray="6 5"' : "") + ' stroke-linejoin="round" stroke-linecap="round"/>';
    L.pts.forEach(function (p) {
      if (p[1] === null) return;
      s += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="' + (L.dot === false ? 0 : 2.2) + '" fill="' + L.color + '">' +
        "<title>" + esc(L.label + " · " + p[0] + ": " + fmtN(p[1])) + "</title></circle>";
    });
  });
  s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + (H - mb) + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}
function legend(lines) {
  var h = '<div class="legend">';
  lines.forEach(function (L) {
    h += '<span><i style="' + (L.dash ? "background:repeating-linear-gradient(90deg," + L.color + " 0 5px,transparent 5px 9px)" : "background:" + L.color) + '"></i>' + esc(L.label) + "</span>";
  });
  return h + "</div>";
}
var COLORS = ["#0d6b62", "#1f4e79", "#a9551a", "#6b4c9a", "#2b7a3d", "#8c2f39", "#0b6a8f", "#8a6d1f"];
function svgBars(items, opts) {
  opts = opts || {};
  var dec = opts.dec === undefined ? 0 : opts.dec;
  var W = 940, rowH = opts.rowH || 32, ml = opts.ml || 190, mr = 110, mt = 8, mb = 26;
  var H = mt + items.length * rowH + mb;
  var hi = Math.max.apply(null, items.map(function (x) { return x.v; }));
  var span = hi || 1;
  var s = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + esc(opts.aria || "") + '">';
  items.forEach(function (it, i) {
    var y = mt + i * rowH + 6, w = Math.max(1, (it.v / span) * (W - ml - mr));
    s += '<text x="' + (ml - 10) + '" y="' + (y + 15) + '" text-anchor="end" font-size="12" fill="#0f1d26">' + esc(it.label) + "</text>";
    s += '<rect x="' + ml + '" y="' + y + '" width="' + w.toFixed(1) + '" height="20" rx="3" fill="' + (it.color || COLORS[0]) + '"><title>' +
      esc(it.label + ": " + fmtN(it.v) + (it.note ? " · " + it.note : "")) + "</title></rect>";
    s += '<text x="' + (ml + w + 8).toFixed(1) + '" y="' + (y + 15) + '" font-size="12" fill="#2f404b" direction="ltr" style="unicode-bidi:isolate">' + fmt(it.v, dec) +
      (it.note ? '<tspan fill="#5a6a76" font-size="10.5" dx="5">' + esc(it.note) + "</tspan>" : "") + "</text>";
  });
  s += '<line x1="' + ml + '" x2="' + ml + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="#d5dde2"/>';
  return s + "</svg>";
}

/* ---------- blocks ---------- */
function figs(items) {
  var h = '<div class="figs">';
  items.forEach(function (it) {
    h += '<div class="fig"><div class="fl">' + it[0] + '</div><div class="fv">' + it[1] +
      (it[2] ? '<span class="fu">' + it[2] + "</span>" : "") + "</div>" +
      (it[3] ? '<div class="fn">' + it[3] + "</div>" : "") + "</div>";
  });
  return h + "</div>";
}
function formula(txt) { return '<div class="formula">' + esc(txt) + "</div>"; }
function note(txt, cls) { return '<div class="note' + (cls ? " " + cls : "") + '">' + txt + "</div>"; }
function concl(txt) { return '<div class="concl"><span class="cl">' + t("الخلاصة", "Conclusion") + "</span>" + txt + "</div>"; }
function cap(txt) { return '<div class="cap">' + txt + "</div>"; }
function tbl(headers, rows, cls) {
  var h = '<div class="scroll"><table' + (cls ? ' class="' + cls + '"' : "") + "><thead><tr>" +
    headers.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr></thead><tbody>";
  rows.forEach(function (r) {
    h += "<tr>" + r.map(function (c) {
      var isNum = typeof c === "number";
      return '<td' + (isNum ? ' class="num"' : "") + ">" + (isNum ? fmtN(c) : (c === null || c === undefined ? '<span class="muted">—</span>' : c)) + "</td>";
    }).join("") + "</tr>";
  });
  return h + "</tbody></table></div>";
}
function explainHtml(e) {
  if (!e) return "";
  var W = e.where || ["من اللقطة المخزّنة داخل الملف.", "From the snapshot stored inside the file."];
  var Y = e.why || ["عشان تعرف الرقم قبل ما تبني عليه.", "So you know the figure before building on it."];
  var A = e.ana || ["زي ما تقرا رقم في عداد وتتأكد من وحدته.", "Like reading a gauge and checking its unit."];
  return '<details class="explain"><summary>' + t("شرح مبسط", "Plain explanation") + '</summary><div class="ex-body">' +
    '<p><span class="ex-l">' + t("ما الذي يقيسه", "What it measures") + "</span>" + t(e.what[0], e.what[1]) + "</p>" +
    '<p><span class="ex-l">' + t("مثال من الحياة", "An everyday analogy") + "</span>" + t(A[0], A[1]) + "</p>" +
    '<p><span class="ex-l">' + t("من أين تأتي الأرقام", "Where the numbers come from") + "</span>" + t(W[0], W[1]) + "</p>" +
    '<p><span class="ex-l">' + t("لماذا يهم", "Why it matters") + "</span>" + t(Y[0], Y[1]) + "</p>" +
    "</div></details>";
}
function ex(key) { return explainHtml(EX[key]); }

/* ============================================================================
   Part 3: plain-language explanations for the screens and the controls
   ========================================================================== */
var EX = {
 "screen:overview": {
  what: ["الصفحة دي بتعرض صورة سريعة للشبكة: كام مستودع داتافيرس في العالم، في كام دولة، وكام مجموعة بيانات قابلة للقياس، وكام منها بيخص مصر. كل كارت مكتوب تحته من أين جاء رقمه وهل هو مقاس من المستودع نفسه ولا منشور على صفحة المشروع.",
        "This page gives a quick picture of the network: how many Dataverse repositories exist, in how many countries, how many datasets can actually be measured, and how many concern Egypt. Under each card it says where the number came from and whether it was measured from the repository itself or taken from the project's own page."],
  ana: ["زي ما تدخل سوق كبير: أول حاجة تشوفها كام محل وكام منطقة، وبعدين تعرف إن مش كل المحلات فاتحة بابها للزوار في نفس الوقت. الأرقام هنا بتفرّق بين اللي اتقاس واللي اتقال.",
       "Like walking into a large market: first you see how many shops and how many districts, then you learn that not every shop opens its door to visitors at the same time. The numbers here keep what was measured apart from what was merely stated."],
  where: ["قائمة المستودعات (152) قرئت من صفحة Explore the Dataverse نفسها، وأرقام مجموعات البيانات سُحبت من واجهة كل مستودع البرمجية في نفس اليوم. اللي الواجهة رفضت ترد عليه مكتوب جنبه إنه غير مقاس.",
           "The list of 152 repositories was read from the Explore the Dataverse page itself, and the dataset counts were pulled from each repository's own API the same day. Where a repository refused to answer, the app says the figure is not measured instead of guessing."],
  why: ["عشان تعرف حجم الشبكة الحقيقي، وتعرف كمان حدود اللي تعرفه: مستودع كبير زي هارفارد ما بيردّش على الطلبات الآلية، ورقمه هنا منشور على صفحة المشروع.",
       "So you know the real size of the network and the limits of what you know: a large repository such as Harvard does not answer automated requests, and its figure here is the one published on the project's page."]
 },
 "screen:series": {
  what: ["الصفحة دي بتعرض التغير مع الوقت: مجموع مجموعات البيانات المنشورة في المستودعات اللي بتنشر سلسلة شهرية، أو عدد المستودعات نفسها سنة بسنة من 2008.",
        "This page shows change over time: total published datasets in the repositories that publish a monthly series, or the number of repositories themselves year by year since 2008."],
  ana: ["زي عداد كيلومترات في عربية: الرقم بيزيد مع الوقت، وسرعة زيادته هي اللي بتفرق بين عربية بتجري وعربية واقفة.",
       "Like an odometer in a car: the number grows with time, and how fast it grows separates a moving car from a parked one."],
  where: ["السلسلة الشهرية من <code>/api/info/metrics/datasets/monthly</code> في كل مستودع، وبتعد مجموعات البيانات حسب شهر النشر المسجل في الميتاداتا. عدد المستودعات من سنة التأسيس المكتوبة في القائمة الرسمية.",
           "The monthly series comes from each repository's <code>/api/info/metrics/datasets/monthly</code> endpoint, which counts datasets by the publication month recorded in their metadata. Repository counts come from the launch year in the official list."],
  why: ["عشان تفرّق بين شبكة بتكبر بسرعة وشبكة واقفة، وتعرف هل النمو جه من مستودعات جديدة ولا من نفس المستودعات بتودع أكتر.",
       "So you can tell a fast-growing network from a flat one, and see whether growth came from new repositories or from existing ones depositing more."]
 },
 "screen:compare": {
  what: ["الصفحة دي بتحط الدول جانب بعض: عدد المستودعات في كل دولة، وحجم مجموعات البيانات المقاسة فيها، وعدد مجموعات البيانات اللي بتذكر مصر أو أي دولة مقارنة في تغطيتها الجغرافية.",
        "This page sets countries side by side: how many repositories each has, how many datasets were measured in them, and how many datasets list Egypt or a comparison country in their geographic coverage."],
  ana: ["زي ما تحط كذا سلة جنب بعض: لازم تعرف حجم السلة قبل ما تقارن اللي فيها. دولة فيها مستودع واحد ما ينفعش تتقارن بدولة فيها عشرين من غير ما تقول كده.",
       "Like putting several baskets side by side: you need the size of the basket before comparing contents. A country with one repository cannot be compared with one that has twenty without saying so."],
  where: ["الأرقام من واجهات المستودعات نفسها في نفس اليوم. مجموعة البيانات المنسوبة لدولة هي اللي ميتاداتاها بتسمي الدولة في التغطية الجغرافية، ومجموعة واحدة بتغطي خمسين دولة بتتحسب في الخمسين، وده مكتوب في كل تحليل بيستخدم الرقم.",
           "The figures come from the repositories' own APIs the same day. A dataset attributed to a country is one whose metadata names it in geographic coverage; a dataset covering fifty countries is counted in all fifty, and every analysis using the figure says so."],
  why: ["عشان المقارنة تبقى عادلة: مين عنده بنية تحتية ومين عنده بيانات عن المنطقة، والفرق بين الاتنين.",
       "So the comparison stays fair: who has infrastructure and who holds data about the region, which are two different things."]
 },
 "screen:simulate": {
  what: ["الصفحة دي بتاخد آخر رقم مقاس وبتطبق عليه معدل نمو تختاره أنت لسنين جاية. مفيش رقم منها منشور: كلها حساب ظاهر بالمعادلة، ومكتوب عليها «إسقاط».",
        "This page takes the last measured value and applies a growth rate you choose for future years. None of these numbers is published: they are arithmetic with the formula printed, and every one is labelled a projection."],
  ana: ["زي ما تحسب ميعاد وصولك لو مشيت بنفس السرعة الحالية: مفيد للتخطيط، لكنه مش وعد.",
       "Like working out your arrival time at the current speed: useful for planning, but not a promise."],
  where: ["نقطة البداية رقم مقاس من واجهات المستودعات في يوم السحب. المعدل الافتراضي نمو آخر 12 شهراً من نفس البيانات، وتقدر تغيّره. كل ما بعد نقطة البداية حساب البرنامج.",
           "The starting point is measured from the repositories' APIs on the retrieval day. The default rate is the last 12 months' growth from the same data, and you can change it. Everything after the starting point is computed by the app."],
  why: ["عشان تشوف أثر معدل معين على المدى القريب، والمعدل المطلوب للوصول لهدف تحدده، بدل ما تتوقع رقم من غير أساس.",
       "So you can see what a given rate produces over a few years, and what rate a chosen target would need, instead of expecting a number with no basis."]
 },
 "screen:analyses": {
  what: ["الصفحة دي فيها التحليلات المرقّمة: كل واحد بيحسب أرقامه من اللقطة المخزّنة، وبيعرض المعادلة بأرقامها، والافتراض، والخلاصة بالكلام العادي.",
        "This page holds the numbered analyses: each computes its own figures from the stored snapshot and shows the formula with its numbers, the assumption, and the conclusion in plain words."],
  ana: ["زي تقرير قصير: قياس، ثم شرح إزاي اتقاس، ثم جملة واحدة معناها إيه.",
       "Like a short report: a measurement, then how it was measured, then one sentence on what it means."],
  where: ["كل الأرقام من نفس اللقطة المأخوذة من المستودعات وصفحة المشروع في يوم واحد. أي رقم غير متاح مكتوب إنه غير متاح، ومفيش ملء فراغات.",
           "All figures come from the same snapshot taken from the repositories and the project page on one day. Anything unavailable is labelled unavailable, and no gap is filled."],
  why: ["عشان تعرف مش بس الرقم، لكن إيه اللي بيقوله وإيه اللي ما يقولهوش. التحليلات بتوصف، وما بتدّعيش سبب.",
       "So you know not only the number but what it says and what it does not. The analyses describe; they do not claim causes."]
 },
 "screen:sources": {
  what: ["الصفحة دي بتقول المصدر بالظبط: مين نشر البيانات، بأي ترخيص، إزاي اتسحبت، وإيه اللي المستودعات رفضت ترد عليه.",
        "This page states the source exactly: who published the data, under which licence, how it was downloaded, and what the repositories refused to answer."],
  ana: ["زي الملصق على علبة: المادة، الجرعة، والتحذيرات. لو ما عرفتش المصدر، ما تقدرش تعتمد على الرقم.",
       "Like the label on a package: contents, dose and warnings. If you do not know the source, you cannot rely on the number."],
  where: ["فيها المسار الكامل لكل طلب، وتاريخ السحب، وقائمة المستودعات اللي ما ردّتش مع سبب كل واحد منها.",
           "It lists the full path of every request, the retrieval date, and every repository that did not answer with the reason for each."],
  why: ["عشان أي حد يقدر يعيد نفس الأرقام، ويعرف بالظبط إيه اللي التطبيق ما عندوش إجابة عليه.",
       "So anyone can reproduce the numbers and know exactly what the app has no answer for."]
 }
};
EX["ctl:series"] = {
 what: ["القائمة دي بتختار السلسلة اللي تترسم: مجموع مجموعات البيانات المنشورة، أو عدد المستودعات، أو مجموعات البيانات المنشورة كل سنة (مش تراكمي).",
        "This control chooses which series to draw: total published datasets, the number of repositories, or datasets published each year (not cumulative)."],
 ana: ["زي اختيار مؤشر في ساعة: نفس الساعة، وكل مؤشر بيقول حاجة مختلفة.",
       "Like choosing a dial on a watch: same watch, each dial tells you something different."],
 where: ["كل السلاسل محسوبة من نفس اللقطة المخزّنة داخل الملف.",
         "All three series are computed from the same snapshot stored inside the file."],
 why: ["عشان تشوف نفس البيانات كنمو كلي أو كنشاط سنوي.",
       "So you can see the same data as total growth or as yearly activity."]
};
EX["ctl:from"] = {
 what: ["بيحدد أول سنة تظهر في الرسم والجدول. الاختيار مش بيغيّر البيانات، بس بيقرّب الفترة اللي بتبص عليها.",
        "It sets the first year shown in the chart and table. It does not change the data, it only zooms the period you look at."],
 ana: ["زي ما تقرّب على خريطة: نفس الخريطة، بس بتشوف جزء منها بتفصيل أكتر.",
       "Like zooming into a map: the same map, but you see part of it in more detail."],
 where: ["السنوات من السلسلة المخزّنة نفسها؛ أول سنة متاحة هي أول شهر فيه رقم.",
         "The years come from the stored series itself; the first available year is the first month with a value."],
 why: ["عشان السنوات القديمة جداً ما تسحبش الرسم لتحت وتخفي الحركة الحديثة.",
       "So very old years do not flatten the chart and hide recent movement."]
};
EX["ctl:export"] = {
 what: ["زرار بينزّل اللي على الشاشة كملف CSV يفتح في Excel، بكل رقم وسنته ومصدره.",
        "This button downloads what is on screen as a CSV file that opens in Excel, with every figure, its year and its source."],
 ana: ["زي ما تصوّر الصفحة، لكن بدل صورة بتاخد الجدول نفسه قابل للتعديل.",
       "Like taking a picture of the page, except you get the table itself, editable."],
 where: ["من نفس اللقطة المخزّنة، بدون تعديل. الملف بينزل على جهازك، والتطبيق ما بيبعتش حاجة لأي مكان.",
         "From the same stored snapshot, unmodified. The file lands on your device, and the app sends nothing anywhere."],
 why: ["عشان تكمل شغلك في Excel أو تبعت الأرقام لحد يتحقق منها.",
       "So you can continue in Excel or send the numbers to someone to check."]
};
EX["ctl:measure"] = {
 what: ["القائمة دي بتختار المقياس اللي تترتب بيه الدول: عدد المستودعات، أو حجم مجموعات البيانات المقاسة، أو عدد مجموعات البيانات اللي بتذكر مصر، أو دولة مقارنة أخرى.",
        "This control chooses the measure countries are ordered by: number of repositories, measured dataset volume, datasets listing Egypt, or another comparison country."],
 ana: ["زي ما تختار ترتب الفصول حسب عدد الطلبة ولا حسب المساحة: نفس الفصول، وترتيب مختلف.",
       "Like sorting classrooms by number of students or by floor area: same rooms, different order."],
 where: ["من اللقطة المخزّنة. عدد المستودعات من القائمة الرسمية، والأحجام من واجهات المستودعات.",
         "From the stored snapshot. Repository counts come from the official list, volumes from the repositories' APIs."],
 why: ["عشان ماتخلطش بين حجم البنية التحتية وحجم البيانات: دول مش نفس الحاجة.",
       "So you do not mix infrastructure with data volume: they are not the same thing."]
};
function exO(o) { return explainHtml(o); }

/* ============================================================================
   Part 4: shell — tabs, language, routing
   ========================================================================== */
var TABS = [
 { id: "overview", ar: "نظرة عامة", en: "Overview" },
 { id: "series", ar: "السلاسل الزمنية", en: "Series" },
 { id: "compare", ar: "المقارنة", en: "Comparison" },
 { id: "simulate", ar: "محاكاة", en: "Simulation" },
 { id: "analyses", ar: "التحليلات", en: "Analyses" },
 { id: "sources", ar: "المصادر والمنهج", en: "Sources & method" }
];
var state = {
 screen: "overview", ser: "net", from: 2008, cmp: "c:Egypt", simHz: 2030, simRate: null, simTarget: null, anaQ: ""
};
function setHash() {
  var h = "#" + state.screen;
  try { history.replaceState(null, "", h); } catch (e) {}
}
function readHash() {
  var h = (location.hash || "").replace(/^#/, "");
  if (!h) return;
  var parts = h.split("/");
  if (/^a\d+$/.test(h)) { state.screen = "analyses"; state.jump = Number(h.slice(1)); return; }
  if (parts[0] === "a" && parts[1]) { state.screen = "analyses"; state.jump = Number(parts[1]); return; }
  TABS.forEach(function (x) { if (x.id === parts[0]) state.screen = parts[0]; });
}
function renderTabs() {
  var box = el("tabs"); if (!box) return;
  box.innerHTML = TABS.map(function (x) {
    return '<button type="button" role="tab" id="tab-' + x.id + '" data-tab="' + x.id + '" aria-selected="' +
      (state.screen === x.id ? "true" : "false") + '">' + esc(t(x.ar, x.en)) + "</button>";
  }).join("");
}
function renderHead() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = isAr() ? "rtl" : "ltr";
  document.title = t("مستكشف داتافيرس — مستودعات بيانات البحث", "Dataverse repository explorer");
  var ti = el("appTitle"); if (ti) ti.textContent = t("مستكشف داتافيرس", "Dataverse explorer");
  var sub = el("appSub");
  if (sub) sub.textContent = t("مشروع داتافيرس · " + INST.length + " مستودعاً · لقطة " + META.retrieved_utc.slice(0, 10),
                                "The Dataverse Project · " + INST.length + " repositories · snapshot " + META.retrieved_utc.slice(0, 10));
  var lbl = el("lblDefault"); if (lbl) lbl.textContent = t("اللغة الافتراضية", "Default language");
  document.querySelectorAll("[data-lang]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang") === LANG ? "true" : "false");
  });
  var dl = document.querySelector("[data-deflang]");
  if (dl) dl.value = DEFLANG;
}
function setLang(l) { LANG = l === "en" ? "en" : "ar"; lsSet("dv.lang", LANG); render(); }
function setDefLang(l) { DEFLANG = l === "en" ? "en" : "ar"; lsSet("dv.deflang", DEFLANG); setLang(DEFLANG); }
function renderFoot() {
  var f = el("foot"); if (!f) return;
  f.innerHTML = '<div class="foot-in">' + t(
    "المصدر: مشروع داتافيرس (dataverse.org/explore) وواجهات المستودعات نفسها. اللقطة: " + META.retrieved_utc.slice(0, 10) +
    ". التطبيق يعمل بدون إنترنت من بيانات مخزّنة داخله، وكل رقم فيه يحمل مصدره.",
    "Source: the Dataverse Project (dataverse.org/explore) and the repositories' own APIs. Snapshot: " + META.retrieved_utc.slice(0, 10) +
    ". The app runs offline from data stored inside it, and every figure carries its source.") +
    '<div class="foot-set"><label>' + t("اللغة الافتراضية عند الفتح", "Default language on open") +
    '<select data-deflang2 aria-label="default language"><option value="ar">العربية</option><option value="en">English</option></select></label>' +
    exO({ what: [t("بتحدد اللغة اللي التطبيق يفتح بيها في المرة الجاية.", "It sets the language the app opens in next time."),
                 t("الاختيار محفوظ في المتصفح على جهازك، ومش بيتبعت لأي مكان.", "The choice is saved in your browser on your device and is not sent anywhere.")] }) +
    "</div></div>";
  var d2 = document.querySelector("[data-deflang2]");
  if (d2) { d2.value = DEFLANG; }
}

/* ============================================================================
   Part 5: overview
   ========================================================================== */
function kpi(label, value, unit, prov, exobj) {
  return '<div class="card kpi"><div class="n">' + label + "</div>" +
    '<div class="v">' + value + (unit ? '<span class="u">' + unit + "</span>" : "") + "</div>" +
    '<div class="prov">' + prov + "</div>" + (exobj ? exO(exobj) : "") + "</div>";
}
function viewOverview() {
  var m = measured(), tot = dsTotal(m), liveN = live().length;
  var biggest = m.slice().sort(function (a, b) { return b.ds - a.ds; })[0];
  var egRows = EROWS.length, egGlobalN = EROWS.filter(egGlobal).length;
  var usa = CN.USA ? CN.USA.n : 0, eu = CK.Europe ? CK.Europe.n : 0;
  var h = "<h2>" + t("نظرة عامة على الشبكة", "The network at a glance") + "</h2>" +
    '<p class="lede">' + t("مستودعات داتافيرس في العالم: كم عددها، وكم مجموعة بيانات تحمل، وكم منها يخص مصر. الأرقام المقاسة مفصولة عن الأرقام المنشورة على صفحة المشروع.",
      "Dataverse repositories worldwide: how many there are, how many datasets they hold, and how many concern Egypt. Measured figures are kept apart from figures published on the project's own page.") + "</p>" + ex("screen:overview");
  h += '<div class="grid g4">';
  h += kpi(t("مستودعات في القائمة الرسمية", "Repositories in the official list"), fmtN(INST.length), t("مستودعاً", "repositories"),
    t("من صفحة Explore the Dataverse · " + META.retrieved_utc.slice(0, 10), "From Explore the Dataverse · " + META.retrieved_utc.slice(0, 10)),
    { what: [t("عدد المستودعات اللي بتشغّل برنامج داتافيرس ومذكورة في القائمة اللي يحتفظ بها المجتمع.", "How many repositories run the Dataverse software and appear in the community-maintained list."),
             t("زي عدد المحلات في سوق: قائمة رسمية، مش تقدير.", "Like counting the shops in a market: an official list, not an estimate.")],
      where: [t("صفحة المشروع نفسها، مجمّعة حسب القارة.", "The project's own page, grouped by continent."),
              t("كل مستودع في القائمة له رابط لموقعه.", "Every repository in the list links to its own site.")],
      why: [t("عشان تعرف حجم الشبكة قبل ما تقارن أي حاجة تانية.", "So you know the size of the network before comparing anything else.")] });
  h += kpi(t("دولة فيها مستودع واحد على الأقل", "Countries with at least one repository"), fmtN(Object.keys(CN).length), t("دولة", "countries"),
    t("محسوب من القائمة · " + META.retrieved_utc.slice(0, 10), "Counted from the list · " + META.retrieved_utc.slice(0, 10)),
    { what: [t("عدد الدول اللي فيها مستودع واحد على الأقل، مش عدد المستودعات.", "The number of countries with at least one repository, not the number of repositories."),
             t("زي ما تعد المدن اللي فيها فرع بنك، مش عدد الفروع.", "Like counting the cities with a bank branch, not the branches.")],
      where: [t("عمود الدولة في القائمة الرسمية.", "The country column of the official list."),
              t("مصر مش في القائمة: مفيش مستودع داتافيرس مصري.", "Egypt is not in the list: there is no Egyptian Dataverse repository.")],
      why: [t("عشان تعرف انتشار الشبكة الجغرافي، مش حجمها فقط.", "So you see the geographic spread, not only the size.")] });
  h += kpi(t("مجموعات بيانات برقم موثّق", "Datasets with a documented figure"), fmtN(tot), t("مجموعة", "datasets"),
    t("مقاس من الواجهات + هارفارد من صفحة المشروع + أرقام من القائمة", "Measured from the APIs + Harvard from the project page + figures from the list"),
    { what: [t("مجموع مجموعات البيانات المنشورة في المستودعات اللي عندنا لها رقم: مقاس من الواجهة، أو منشور على صفحة المشروع، أو مكتوب في القائمة.", "The total of published datasets in the repositories we have a figure for: measured from the API, published on the project page, or stated in the list."),
             t("زي ما تجمع عدد الكتب اللي تعرفه في كل مكتبة: بعض المكتبات عدّيتها، وبعضها أخدت رقمها من لوحتها، وبعضها ما لوش رقم.", "Like adding up the books you know about in each library: some you counted, some you read from the sign, some have no number.")],
      where: [t("واجهات المستودعات يوم السحب، وصفحة المشروع، وقائمة المستودعات.", "The repositories' APIs on the retrieval day, the project page, and the repository list."),
              t("المستودعات اللي بدون رقم مش محسوبة هنا ومش مقدّرة.", "Repositories with no figure are neither counted here nor estimated.")],
      why: [t("عشان الرقم الإجمالي يبقى حد أدنى موثّق، مش تقدير.", "So the total is a documented minimum, not an estimate.")] });
  h += kpi(t("مستودعات ردّت على الواجهة", "Repositories that answered their API"), fmtN(liveN) + " / " + fmtN(INST.length), "",
    t("الطلب: <code>/api/info/metrics/datasets</code>", "Request: <code>/api/info/metrics/datasets</code>"),
    { what: [t("كام مستودع وافق يرد على طلب آلي بسيط في يوم السحب.", "How many repositories agreed to answer a simple automated request on the retrieval day."),
             t("زي ما تدق باب محل: اللي فتحلك تقدر تقيسه، واللي سايب لافتة «ممنوع الدخول» ما ينفعش تخمّن اللي جواه.", "Like knocking on a shop door: the ones that open can be measured, and the ones with a no-entry sign cannot be guessed at.")],
      where: [t("نفس الطلب لكل مستودع. الرفض مسجّل بسبب: 403، أو حائط ضد الروبوتات، أو اسم نطاق لا يستجيب.", "The same request to every repository. Refusals are recorded with a reason: 403, a bot wall, or a hostname that does not answer.")],
      why: [t("عشان تعرف نسبة الشبكة اللي الرقم الإجمالي بيغطيها فعلاً.", "So you know what share of the network the total actually covers.")] });
  h += kpi(t("مجموعة بيانات تذكر مصر", "Datasets listing Egypt"), fmtN(EGY.facet_total), t("مجموعة", "datasets"),
    t("تغطية جغرافية تسمّي مصر · " + peerHolders("Egypt") + " مستودعاً", "Geographic coverage naming Egypt · " + peerHolders("Egypt") + " repositories"),
    { what: [t("عدد مجموعات البيانات اللي ميتاداتاها بتسمي مصر في التغطية الجغرافية، في المستودعات اللي ردّت.", "How many datasets name Egypt in their geographic coverage, among the repositories that answered."),
             t("زي ما تدور في فهرس مكتبات على «مصر» في بطاقة الكتاب: اللي بيلاقيها بيدخل، ومش كل كتاب عن مصر مكتوب على بطاقته.", "Like searching a library index for Egypt on the catalogue card: what matches is listed, and not every book about Egypt says so on its card.")],
      where: [t("فلتر <code>fq=country:Egypt</code> في واجهة كل مستودع. المجموعة اللي تغطي 50 دولة بتتحسب هنا، ومش معناها إنها مصرية.", "The <code>fq=country:Egypt</code> filter in each repository's API. A dataset covering 50 countries is counted here, and that does not make it Egyptian.")],
      why: [t("ده أقرب مقياس متاح لوجود بيانات عن مصر في الشبكة، مع حدود واضحة.", "This is the closest available measure of data about Egypt in the network, with clear limits.")] });
  h += kpi(t("مستودعات تحمل بيانات عن مصر", "Repositories holding data about Egypt"), fmtN(peerHolders("Egypt")), t("مستودعاً", "repositories"),
    t("أكبرها " + (PEER.Egypt.top[0] ? PEER.Egypt.top[0][0] : "—") + " بـ" + fmtN(PEER.Egypt.top[0] ? PEER.Egypt.top[0][1] : 0) + " مجموعة",
      "Largest: " + (PEER.Egypt.top[0] ? PEER.Egypt.top[0][0] : "—") + " with " + fmtN(PEER.Egypt.top[0] ? PEER.Egypt.top[0][1] : 0)),
    { what: [t("كام مستودع عنده مجموعة واحدة على الأقل بتسمي مصر.", "How many repositories hold at least one dataset naming Egypt."),
             t("زي ما تعد المكتبات اللي فيها كتاب عن مصر، مش عدد الكتب.", "Like counting the libraries with a book about Egypt, not the books.")],
      where: [t("نفس فلتر الدولة في واجهات المستودعات اللي ردّت.", "The same country filter in the APIs that answered.")],
      why: [t("عشان تعرف مين فعلاً بيحفظ بيانات المنطقة، ومصر مش من بينهم بمستودعها.", "So you see who actually keeps data about the region, and Egypt is not among them with a repository of its own.")] });
  h += "</div>";
  var facts = [];
  facts.push(t("أكبر مستودع مقاس هو " + biggest.name + " (" + t(cAr(biggest.country), biggest.country) + ") بـ" + fmtN(biggest.ds) + " مجموعة، أي " +
    pct(biggest.ds / tot * 100) + " من مجموع الأرقام الموثقة.",
    "The largest measured repository is " + biggest.name + " (" + t(cAr(biggest.country), biggest.country) + ") with " + fmtN(biggest.ds) + " datasets, " +
    pct(biggest.ds / tot * 100) + " of the documented total."));
  facts.push(t("الولايات المتحدة فيها " + usa + " مستودعاً، وأوروبا كلها " + eu + " من " + INST.length + "، أي " + pct(eu / INST.length * 100) + ".",
    "The United States has " + usa + " repositories and Europe " + eu + " of " + INST.length + ", which is " + pct(eu / INST.length * 100) + "."));
  facts.push(t("مصر ما لهاش مستودع في القائمة، لكن " + fmtN(EGY.facet_total) + " مجموعة في " + peerHolders("Egypt") +
    " مستودعاً بتسمّي مصر في تغطيتها الجغرافية، و" + fmtN(egGlobalN) + " منها (" + pct(egGlobalN / egRows * 100) + ") تغطي عشر دول أو أكثر.",
    "Egypt has no repository in the list, but " + fmtN(EGY.facet_total) + " datasets in " + peerHolders("Egypt") +
    " repositories name Egypt in their geographic coverage, and " + fmtN(egGlobalN) + " of them (" + pct(egGlobalN / egRows * 100) + ") cover ten countries or more."));
  facts.push(t("الرقم الإجمالي يغطي " + fmtN(liveN) + " مستودعاً مقاساً مباشرة من " + INST.length + "، أي " + pct(liveN / INST.length * 100) +
    "؛ الباقي موثّق من صفحة المشروع أو القائمة، أو غير متاح.",
    "The total covers " + fmtN(liveN) + " repositories measured directly out of " + INST.length + ", which is " + pct(liveN / INST.length * 100) +
    "; the rest is documented from the project page or the list, or is unavailable."));
  h += '<div class="card"><h3>' + t("أربع جمل محسوبة من الأرقام", "Four sentences computed from the numbers") + "</h3>" +
    '<ul class="plain">' + facts.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
    exO({ what: [t("جمل مكتوبة من الأرقام نفسها، مش من نص جاهز.", "Sentences written from the numbers themselves, not from fixed text."),
                 t("زي ما تحكي لصاحبك اللي في الجدول بدل ما توريه الجدول كله.", "Like telling a friend what is in the table instead of showing the whole table.")],
          where: [t("كل رقم في الجملة محسوب من اللقطة المخزّنة في نفس لحظة العرض.", "Every number in the sentence is computed from the stored snapshot at render time.")],
          why: [t("عشان أي تعديل في البيانات يغيّر الجملة، وما تبقاش الجملة أقدم من الرقم.", "So any change in the data changes the sentence, and the sentence never gets older than the number.")] }) + "</div>";
  var contItems = Object.keys(CK).sort(function (a, b) { return CK[b].n - CK[a].n; }).map(function (k) {
    return { label: t(contAr(k), k), v: CK[k].n, note: fmtN(CK[k].ds) + t(" مجموعة", " datasets"), color: COLORS[0] };
  });
  h += '<div class="card"><h3>' + t("المستودعات حسب القارة", "Repositories by continent") + "</h3>" + svgBars(contItems, { ml: 150 }) +
    cap(t("الرقم على يمين العمود هو عدد المستودعات، والرمادي حجم مجموعات البيانات الموثقة في نفس القارة.", "The figure beside each bar is the number of repositories; the grey note is the documented dataset volume in that continent.")) +
    exO({ what: [t("عدد المستودعات في كل قارة، وحجم البيانات الموثقة فيها.", "How many repositories each continent has, and the documented dataset volume there."),
                 t("زي خريطة كثافة: أي قارة فيها فروع أكتر، وأي واحدة فيها بيانات أكتر.", "Like a density map: which continent has more branches, and which holds more data.")],
          where: [t("عمود القارة في القائمة الرسمية، وأرقام المستودعات من واجهاتها.", "The continent column in the official list, and dataset figures from the repositories' APIs.")],
          why: [t("عشان تشوف إن الشبكة أوروبية الطابع، والمنطقة العربية فيها مستودعان فقط، كلاهما في لبنان.", "So you see the network is mostly European, and the Arab region has only two repositories, both in Lebanon.")] }) + "</div>";
  var topC = Object.keys(CN).map(function (k) { return [k, CN[k].ds, CN[k].n]; })
    .sort(function (a, b) { return b[1] - a[1]; }).slice(0, 12);
  var cItems = topC.map(function (r) { return { label: t(cAr(r[0]), r[0]), v: r[1], note: r[2] + t(" مستودعاً", " repos"), color: COLORS[1] }; });
  h += '<div class="card"><h3>' + t("أكبر 12 دولة بحجم البيانات الموثقة", "Top 12 countries by documented dataset volume") + "</h3>" + svgBars(cItems, { ml: 170 }) +
    cap(t("الدولة اللي فيها مستودع واحد أو مستودعان بتظهر بحجم صغير، وده حقيقي مش خطأ في الرسم. رقم هنغاريا جاء معظمه من إعادة عدّ في ديسمبر 2026، وده موضح في التحليل 20.", "A country with one or two repositories shows a small volume, and that is real, not a drawing error. Hungary's figure comes mostly from one re-count in December 2026, as analysis 20 shows.")) +
    exO({ what: [t("مجموع مجموعات البيانات الموثقة لكل دولة، بغض النظر عن عدد مستودعاتها.", "The documented dataset total for each country, regardless of how many repositories it has."),
                 t("زي ما تجمع محصول كل محافظة: محافظة فيها مزرعة كبيرة ممكن تسبق محافظة فيها عشر مزارع صغيرة.", "Like adding up each province's harvest: a province with one large farm can beat one with ten small farms.")],
          where: [t("أرقام المستودعات من واجهاتها أو من القائمة، مجموعة بالدولة.", "Repository figures from their APIs or from the list, summed by country.")],
          why: [t("عشان ماتحكمش على دولة بعدد المستودعات بس: الحجم ممكن يكون في مستودع واحد كبير.", "So you do not judge a country by repository count alone: the volume can sit in one large repository.")] }) + "</div>";
  var srcs = [["api", t("مقاس من واجهة المستودع", "Measured from the repository API")],
              ["page", t("منشور على صفحة المشروع", "Published on the project page")],
              ["registry", t("مكتوب في قائمة المستودعات", "Stated in the repository list")],
              [null, t("بدون رقم", "No figure")]];
  var rows = srcs.map(function (s) {
    var list = INST.filter(function (x) { return x.ds_src === s[0]; });
    return [s[1], list.length, dsTotal(list)];
  });
  h += '<div class="card"><h3>' + t("من أين جاء كل رقم", "Where each figure came from") + "</h3>" +
    tbl([t("مصدر الرقم", "Source of the figure"), t("مستودعات", "Repositories"), t("مجموعات بيانات", "Datasets")], rows) +
    exO({ what: [t("تصنيف المستودعات حسب مصدر رقمها: واجهة، صفحة المشروع، القائمة، أو لا رقم.", "Repositories classified by where their figure came from: API, project page, list, or none."),
                 t("زي ما تفرز فواتير: اللي معاك أصلها، واللي مكتوب في رسالة، واللي ناقص.", "Like sorting receipts: the ones you have, the ones quoted in a message, and the missing ones.")],
          where: [t("محسوب من اللقطة نفسها، مستودعاً بمستودع.", "Computed from the snapshot itself, repository by repository.")],
          why: [t("عشان تعرف وزن كل رقم قبل ما تجمعه مع غيره.", "So you know the weight of each figure before adding it to others.")] }) + "</div>";
  return h;
}
function contAr(k) {
  return ({ Europe: "أوروبا", "South America": "أمريكا الجنوبية", "North America": "أمريكا الشمالية",
            Asia: "آسيا", Africa: "أفريقيا", Australia: "أستراليا" })[k] || k;
}
function cAr(k) {
  return ({ USA: "الولايات المتحدة", Germany: "ألمانيا", Brazil: "البرازيل", Poland: "بولندا", Netherlands: "هولندا",
            Colombia: "كولومبيا", France: "فرنسا", Portugal: "البرتغال", Chile: "تشيلي", Belgium: "بلجيكا",
            Canada: "كندا", Spain: "إسبانيا", Italy: "إيطاليا", Peru: "بيرو", Mexico: "المكسيك", Argentina: "الأرجنتين",
            Lebanon: "لبنان", Kenya: "كينيا", Botswana: "بوتسوانا", Egypt: "مصر", "Saudi Arabia": "السعودية",
            Morocco: "المغرب", Jordan: "الأردن", Turkey: "تركيا", "South Africa": "جنوب أفريقيا",
            Australia: "أستراليا", Austria: "النمسا", Bolivia: "بوليفيا", China: "الصين", "Costa Rica": "كوستاريكا",
            Croatia: "كرواتيا", Czechia: "التشيك", Denmark: "الدنمارك", Ecuador: "الإكوادور", Estonia: "إستونيا",
            "Hong Kong": "هونغ كونغ", Hungary: "هنغاريا", Iceland: "آيسلندا", India: "الهند", Indonesia: "إندونيسيا",
            Ireland: "أيرلندا", Latvia: "لاتفيا", Lithuania: "ليتوانيا", Luxembourg: "لوكسمبورغ", Norway: "النرويج",
            Russia: "روسيا", Singapore: "سنغافورة", Slovenia: "سلوفينيا", "Taiwan (ROC)": "تايوان", Ukraine: "أوكرانيا",
            Uruguay: "أوروغواي" })[k] || k;
}

/* ============================================================================
   Part 6: series
   ========================================================================== */
function yearlySeries(kind) {
  var out = [], prev = null, ys = {};
  if (kind === "inst") {
    launches().forEach(function (r) { ys[r[0]] = r[2]; });
  } else if (kind === "dep") {
    MNET.forEach(function (p) { if (p[0].slice(5, 7) === "12") ys[Number(p[0].slice(0, 4))] = adjAt(p[0]); });
    var l = MNET[MNET.length - 1];
    ys[Number(l[0].slice(0, 4))] = adjAt(l[0]);
  } else {
    MNET.forEach(function (p) { ys[Number(p[0].slice(0, 4))] = p[1]; });
  }
  Object.keys(ys).map(Number).sort(function (a, b) { return a - b; }).forEach(function (y) {
    var v = ys[y];
    if (y < state.from) { return; }
    if (kind === "yearly" || kind === "yeardep") { out.push([y, prev === null ? null : v - prev, prev === null ? null : v - prev]); prev = v; return; }
    out.push([y, v, prev === null ? null : v - prev]);
    prev = v;
  });
  return out;
}
function missingMonths(fromYear) {
  var have = {}, miss = [], first = null, last = null;
  MNET.forEach(function (p) { have[p[0]] = 1; if (!first) first = p[0]; last = p[0]; });
  if (!first) return miss;
  var y = Number(first.slice(0, 4)), m = Number(first.slice(5, 7));
  var ly = Number(last.slice(0, 4)), lm = Number(last.slice(5, 7));
  while (y < ly || (y === ly && m <= lm)) {
    var ym = y + "-" + (m < 10 ? "0" + m : "" + m);
    if (!have[ym] && y >= fromYear) miss.push(ym);
    m++; if (m > 12) { m = 1; y++; }
  }
  return miss;
}
function viewSeries() {
  var kind = state.ser;
  var h = "<h2>" + t("التغير مع الوقت", "Change over time") + "</h2>" +
    '<p class="lede">' + t("مجموع مجموعات البيانات المنشورة في المستودعات اللي بتنشر سلسلة شهرية، أو عدد المستودعات نفسه، سنة بسنة.",
      "Total published datasets in the repositories that publish a monthly series, or the number of repositories itself, year by year.") + "</p>" + ex("screen:series");
  var years = myears().map(Number).filter(function (y) { return y >= 2006; });
  h += '<div class="card"><div class="controls"><div class="ctl-h">' + t("اختيارات الرسم", "Chart controls") + "</div>" +
    '<div class="ctl-row"><div class="fld"><label for="serSel">' + t("السلسلة", "Series") + "</label>" +
    '<select id="serSel">' +
    '<option value="net"' + (kind === "net" ? " selected" : "") + ">" + t("مجموع مجموعات البيانات (تراكمي)", "Total datasets (cumulative)") + "</option>" +
    '<option value="dep"' + (kind === "dep" ? " selected" : "") + ">" + t("تراكمي بعد استبعاد إعادة العدّ", "Cumulative, re-counts removed") + "</option>" +
    '<option value="yeardep"' + (kind === "yeardep" ? " selected" : "") + ">" + t("إيداعات جديدة كل سنة (بدون إعادة العدّ)", "New deposits each year (no re-counts)") + "</option>" +
    '<option value="yearly"' + (kind === "yearly" ? " selected" : "") + ">" + t("مجموعات بيانات جديدة كل سنة (كما نُشرت)", "New datasets each year (as published)") + "</option>" +
    '<option value="inst"' + (kind === "inst" ? " selected" : "") + ">" + t("عدد المستودعات (تراكمي)", "Repositories (cumulative)") + "</option>" +
    "</select></div>" +
    '<div class="fld"><label for="fromSel">' + t("من سنة", "From year") + '</label><select id="fromSel">' +
    years.map(function (y) { return '<option value="' + y + '"' + (state.from === y ? " selected" : "") + ">" + y + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><button type="button" class="dl" data-csv="series">' + t("تنزيل CSV", "Download CSV") + "</button></div></div>" +
    '<div class="ctl-notes">' + ex("ctl:series") + ex("ctl:from") + ex("ctl:export") + "</div></div>";
  var rows = yearlySeries(kind);
  var pts = rows.map(function (r) { return [r[0], r[1]]; });
  var label = kind === "inst" ? t("عدد المستودعات", "Repositories")
    : kind === "yearly" ? t("مجموعات بيانات جديدة في السنة (كما نُشرت)", "New datasets in the year (as published)")
    : kind === "yeardep" ? t("إيداعات جديدة في السنة", "New deposits in the year")
    : kind === "dep" ? t("المجموع التراكمي بدون إعادة العدّ", "Cumulative total without re-counts")
    : t("مجموع مجموعات البيانات", "Total datasets");
  var y0 = pts.length ? pts[0][0] : 2008, y1 = pts.length ? pts[pts.length - 1][0] : 2026;
  h += '<div class="card"><h3>' + esc(label) + " · " + y0 + "–" + y1 + "</h3>" +
    legend([{ label: label, color: COLORS[0] }]) +
    svgLine([{ label: label, color: COLORS[0], pts: pts }], { y0: y0, y1: y1, dec: 0 }) +
    cap(t("كل نقطة هي آخر رقم في السنة، والجدول تحته.", "Each point is the last figure in that year, and the table below carries it.")) +
    exO({ what: [t("مسار السلسلة المختارة سنة بسنة.", "The path of the chosen series, year by year."),
                 t("زي ما ترسم عداد الكيلومترات كل آخر يوم في السنة.", "Like plotting the odometer on the last day of each year.")],
          where: [t("من اللقطة المخزّنة: " + (kind === "inst" ? "سنة تأسيس كل مستودع" : "السلسلة الشهرية من واجهات المستودعات") + ".",
                    "From the stored snapshot: " + (kind === "inst" ? "each repository's launch year" : "the monthly series from the repositories' APIs") + ".")],
          why: [t("عشان تشوف هل النمو مستمر ولا واقف ولا بيتباطأ.", "So you can see whether growth is steady, flat, or slowing.")] }) + "</div>";
  var trows = rows.map(function (r) {
    var chg = (r[2] === null || r[1] === null) ? null : (r[1] - r[2]);
    var pctChg = (chg === null || !r[2]) ? null : (chg / r[2]) * 100;
    return [r[0], r[1] === null ? "—" : fmtN(r[1]), chg === null ? "—" : sgn(chg, 0), pctChg === null ? "—" : sgn(pctChg, 1) + "%"];
  });
  h += '<div class="card"><h3>' + t("الجدول سنة بسنة", "The table, year by year") + "</h3>" +
    tbl([t("السنة", "Year"), esc(label), t("التغير عن السنة السابقة", "Change from previous year"), t("نسبة التغير", "% change")], trows) +
    exO({ what: [t("نفس أرقام الرسم في جدول، مع التغير السنوي ونسبته.", "The same numbers as the chart in a table, with the yearly change and its rate."),
                 t("زي كشف حساب: الرصيد وتحركه في كل سنة.", "Like a bank statement: the balance and its movement each year.")],
          where: [t("محسوبة من نفس السلسلة المخزّنة، بدون أي تعديل.", "Computed from the same stored series, unmodified.")],
          why: [t("عشان تنقل رقم سنة محددة بدقته، وتعرف هل كانت السنة دي أقوى ولا أضعف من اللي قبلها.", "So you can quote one year exactly and see whether it was stronger or weaker than the year before.")] }) + "</div>";
  if (kind !== "inst") {
    var miss = missingMonths(state.from);
    var mNote = miss.length
      ? t("أشهر بدون رقم في السلسلة: " + miss.slice(0, 24).join("، ") + (miss.length > 24 ? " و" + (miss.length - 24) + " شهراً آخر" : "") + ".",
          "Months with no figure in the series: " + miss.slice(0, 24).join(", ") + (miss.length > 24 ? " and " + (miss.length - 24) + " more" : "") + ".")
      : t("مفيش أي شهر ناقص في الفترة المعروضة.", "No month is missing in the shown period.");
    h += '<div class="card"><h3>' + t("الشهور الناقصة", "Missing months") + "</h3>" + note(mNote) +
      exO({ what: [t("أي شهر بين أول شهر وآخر شهر ماله رقم مخزّن.", "Any month between the first and the last that has no stored figure."),
                   t("زي كشف حضور فيه خانة فاضية: معناها ما اتسجلش، مش صفر.", "Like an attendance sheet with a blank: it means not recorded, not zero.")],
            where: [t("محسوبة من السلسلة نفسها، والشهر الناقص ما بيتملاش بأي طريقة.", "Computed from the series itself, and a missing month is never filled in.")],
            why: [t("عشان تعرف إذا كان الخط متصل فعلاً ولا فيه فراغات.", "So you know whether the line is truly continuous or has gaps.")] }) + "</div>";
  }
  return h;
}

/* ============================================================================
   Part 7: comparison
   ========================================================================== */
var PEERLIST = ["Egypt", "Saudi Arabia", "Morocco", "Jordan", "Turkey", "South Africa", "Lebanon"];
function peerRows() {
  return PEERLIST.map(function (c) {
    var tot = peerTotal(c), hold = peerHolders(c), best = (PEER[c].top || [])[0];
    return { c: c, total: tot, holders: hold, best: best };
  });
}
function viewCompare() {
  var meas = state.cmp;
  var h = "<h2>" + t("المقارنة", "Comparison") + "</h2>" +
    '<p class="lede">' + t("مصر والدول المقارنة جانب بعض: عدد المستودعات، وحجم البيانات المقاسة، وعدد مجموعات البيانات اللي بتسمي كل دولة في تغطيتها الجغرافية.",
      "Egypt and the comparison countries side by side: repositories, measured data volume, and how many datasets name each country in their geographic coverage.") + "</p>" + ex("screen:compare");
  h += '<div class="card"><div class="controls"><div class="ctl-h">' + t("اختيار المقياس", "Choose the measure") + "</div>" +
    '<div class="ctl-row"><div class="fld"><label for="cmpSel">' + t("المقياس", "Measure") + "</label><select id=\"cmpSel\">" +
    '<option value="inst"' + (meas === "inst" ? " selected" : "") + ">" + t("عدد المستودعات", "Repositories") + "</option>" +
    '<option value="ds"' + (meas === "ds" ? " selected" : "") + ">" + t("مجموعات البيانات المقاسة", "Measured datasets") + "</option>" +
    PEERLIST.map(function (c) { return '<option value="c:' + c + '"' + (meas === "c:" + c ? " selected" : "") + ">" +
      t("مجموعات بيانات تذكر " + cAr(c), "Datasets listing " + c) + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><button type="button" class="dl" data-csv="compare">' + t("تنزيل CSV", "Download CSV") + "</button></div></div>" +
    '<div class="ctl-notes">' + ex("ctl:measure") + ex("ctl:export") + "</div></div>";

  var items = PEERLIST.map(function (c, i) {
    var v, note;
    if (meas === "inst") { v = CN[c] ? CN[c].n : 0; note = t("مستودعاً", "repos"); }
    else if (meas === "ds") { v = CN[c] ? CN[c].ds : 0; note = t("مجموعة", "datasets"); }
    else { v = peerTotal(c); note = t("مجموعة تذكرها", "datasets listing it"); }
    return { label: t(cAr(c), c), v: v, note: note, color: c === "Egypt" ? COLORS[2] : COLORS[1] };
  });
  var mLabel = meas === "inst" ? t("عدد المستودعات", "Repositories")
    : meas === "ds" ? t("مجموعات البيانات المقاسة", "Measured datasets")
    : t("مجموعات بيانات تذكر " + cAr(meas.slice(2)), "Datasets listing " + meas.slice(2));
  h += '<div class="card"><h3>' + esc(mLabel) + "</h3>" + svgBars(items, { ml: 170 }) +
    cap(t("مصر بلون مختلف لأنها محور المقارنة. العمود يبدأ من الصفر دايماً.", "Egypt is coloured differently because it is the focus. Bars always start at zero.")) +
    exO({ what: [t("المقياس المختار في الدول السبع، كل دولة بعمود.", "The chosen measure for the seven countries, one bar each."),
                 t("زي ما تقارن طول سبع مساطر على حيطة واحدة.", "Like comparing the length of seven rulers on one wall.")],
          where: [t("من اللقطة المخزّنة: القائمة الرسمية للمستودعات، وواجهاتها، وفلتر الدولة في كل واجهة.", "From the stored snapshot: the official repository list, their APIs, and the country filter in each API.")],
          why: [t("عشان تشوف موقع مصر بالنسبة لجيرانها في البنية التحتية وفي البيانات، والفرق بين الاتنين.", "So you see where Egypt stands against its neighbours in infrastructure and in data, and the difference between the two.")] }) + "</div>";

  var rows = PEERLIST.map(function (c) {
    var o = CN[c] || { n: 0, ds: 0, measured: 0 };
    return [t(cAr(c), c), o.n, o.measured, o.ds, peerTotal(c), peerHolders(c), o.ds > 0 ? (peerTotal(c) / o.ds * 10000).toFixed(1) : "—"];
  });
  h += '<div class="card"><h3>' + t("الجدول الكامل للدول السبع", "The full table for the seven countries") + "</h3>" +
    tbl([t("الدولة", "Country"), t("مستودعات", "Repos"), t("منها مقاس", "Measured"), t("مجموعات مقاسة", "Datasets measured"),
         t("مجموعة تذكر الدولة", "Datasets listing it"), t("مستودعات تحملها", "Repositories holding them"),
         t("لكل 10 آلاف مجموعة", "Per 10,000 datasets")], rows) +
    exO({ what: [t("كل المقاييس المتاحة للدول السبع في جدول واحد.", "Every available measure for the seven countries in one table."),
                 t("زي بطاقة لكل دولة فيها أكتر من رقم، وكل رقم جنبه تعريفه.", "Like a card per country with several figures, each labelled.")],
          where: [t("العمود الأخير محسوب: مجموعات البيانات اللي تذكر الدولة ÷ مجموعات الدولة المقاسة × 10000، عشان يبقى قابلاً للمقارنة بين دول بأحجام مختلفة.", "The last column is computed: datasets listing the country ÷ measured datasets in the country × 10,000, so it is comparable across countries of different size.")],
          why: [t("عشان ما تقارنش عدداً مطلقاً بين دولة عندها 100 ألف مجموعة ودولة عندها 100.", "So you do not compare an absolute count between a country with 100,000 datasets and one with 100.")] }) + "</div>";
  return h + compareMore();
}
function compareMore() {
  var h = "";
  var all = Object.keys(CN).map(function (k) { return [k, CN[k].n, CN[k].measured, CN[k].ds, CN[k].eg]; })
    .sort(function (a, b) { return b[1] - a[1] || b[3] - a[3]; });
  h += '<div class="card"><h3>' + t("كل الدول الـ" + all.length, "All " + all.length + " countries") + "</h3>" +
    tbl([t("الدولة", "Country"), t("مستودعات", "Repositories"), t("منها مقاس", "Measured"), t("مجموعات مقاسة", "Datasets measured"),
         t("مجموعة تذكر مصر", "Datasets listing Egypt")], all.map(function (r) {
      return [t(cAr(r[0]), r[0]), r[1], r[2], r[3], r[4] || "—"];
    })) +
    exO({ what: [t("كل دولة في القائمة بعدد مستودعاتها وحجم بياناتها ومجموعاتها التي تذكر مصر.", "Every country in the list with its repository count, data volume, and datasets naming Egypt."),
                 t("زي فهرس كامل بدل ما تسأل دولة دولة.", "Like a full index instead of asking country by country.")],
          where: [t("محسوب من اللقطة: القائمة الرسمية وواجهات المستودعات.", "Computed from the snapshot: the official list and the repositories' APIs.")],
          why: [t("عشان تلاقي دول مش في مقدمة المشهد لكن عندها بيانات عن مصر.", "So you can find countries that are not in the foreground but hold data about Egypt.")] }) + "</div>";

  var top = measured().slice().sort(function (a, b) { return b.ds - a.ds; }).slice(0, 25);
  h += '<div class="card"><h3>' + t("أكبر 25 مستودعاً بالأرقام", "The 25 largest repositories, with figures") + "</h3>" +
    tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("مجموعات", "Datasets"), t("ملفات", "Files"),
         t("تنزيلات", "Downloads"), t("مصدر الرقم", "Figure source")], top.map(function (x) {
      return ['<a href="' + esc(x.url) + '" target="_blank" rel="noopener">' + esc(x.name) + "</a>",
              t(cAr(x.country), x.country), x.ds,
              x.files === null ? "—" : fmtN(x.files), x.downloads === null ? "—" : fmtN(x.downloads),
              x.ds_src === "api" ? t("واجهة المستودع", "repository API") : x.ds_src === "page" ? t("صفحة المشروع", "project page") : t("القائمة", "list")];
    })) +
    cap(t("الروابط تفتح المستودع في المتصفح، والتطبيق نفسه ما بيفتحش أي رابط لوحده.", "The links open the repository in your browser; the app itself never opens a link on its own.")) +
    exO({ what: [t("أكبر المستودعات بعدد المجموعات، مع عدد الملفات والتنزيلات لما تكون متاحة.", "The largest repositories by dataset count, with file and download counts where available."),
                 t("زي ترتيب مكتبات بعدد الكتب، وجنبها عدد الأرفف وعدد الاستعارات.", "Like ranking libraries by books, with shelves and loans alongside.")],
          where: [t("الأرقام من واجهة كل مستودع في يوم السحب؛ عمود المصدر بيقول إذا كان الرقم من الواجهة ولا من القائمة.", "The figures come from each repository's API on the retrieval day; the source column says whether the figure is from the API or the list.")],
          why: [t("عشان تعرف مين بيحمل الحجم الكبير فعلاً، ومين رقمه موثّق بشكل مختلف.", "So you see who really carries the volume, and whose figure is documented differently.")] }) + "</div>";
  return h;
}

/* ============================================================================
   Part 8: simulation
   ========================================================================== */
function simBase() {
  var L = lastMonth();
  var P = prevYearMonth(L[0]);
  var a = adjAt(L[0]), b = P ? adjAt(P[0]) : null;
  var r = (a && b) ? (a / b - 1) : 0;
  return { ym: L[0], v: L[1], y0: Number(L[0].slice(0, 4)), prev: P, rate: r, adj: a, adjPrev: b };
}
function projSeries(v0, r, y0, y1) {
  var out = [];
  for (var y = y0; y <= y1; y++) out.push([y, v0 * Math.pow(1 + r, y - y0)]);
  return out;
}
function repoRate() {
  var L = launches();
  var recent = L.filter(function (r) { return r[0] >= 2021; });
  var added = recent.reduce(function (s, r) { return s + r[1]; }, 0);
  return recent.length ? added / recent.length : 0;
}
function viewSimulate() {
  var B = simBase();
  var rate = state.simRate === null ? B.rate : state.simRate;
  var hz = state.simHz;
  var h = "<h2>" + t("محاكاة", "Simulation") + "</h2>" +
    '<p class="lede">' + t("آخر رقم مقاس، ومعدل نمو تختاره، وسنين جاية. كل رقم بعد نقطة البداية حساب ظاهر، ومكتوب عليه «إسقاط».",
      "The last measured value, a growth rate you choose, and future years. Everything after the starting point is printed arithmetic, labelled a projection.") + "</p>" + ex("screen:simulate");
  h += '<div class="card"><div class="controls"><div class="ctl-h">' + t("مدخلات الحساب", "Inputs") + "</div><div class=\"ctl-row\">" +
    '<div class="fld"><label for="simHz">' + t("لحد سنة", "Up to year") + '</label><select id="simHz">' +
    [2027, 2028, 2029, 2030, 2032, 2035, 2040].map(function (y) { return '<option value="' + y + '"' + (hz === y ? " selected" : "") + ">" + y + "</option>"; }).join("") +
    "</select></div>" +
    '<div class="fld"><label for="simRate">' + t("معدل النمو السنوي %", "Annual growth %") + '</label><input id="simRate" type="number" step="0.1" value="' +
    (rate * 100).toFixed(2) + '" style="width:110px"></div>' +
    '<div class="fld"><label for="simTarget">' + t("هدف (مجموعات بيانات)", "Target (datasets)") + '</label><input id="simTarget" type="number" step="1000" value="' +
    (state.simTarget === null ? Math.round(B.v * 1.5 / 1000) * 1000 : state.simTarget) + '" style="width:130px"></div>' +
    '<div class="fld"><button type="button" class="btn-sm" data-reset="1">' + t("رجّع المعدل المقاس", "Reset to measured rate") + "</button></div></div>" +
    '<div class="ctl-notes">' + ex("screen:simulate") + "</div></div>";

  var proj = projSeries(B.v, rate, B.y0, hz);
  var hist = [];
  for (var y = B.y0 - 10; y <= B.y0; y++) { var e = yearEnd(y); if (e) hist.push([y, e[1]]); }
  var lines = [
    { label: t("مقاس", "Measured"), color: COLORS[0], pts: hist },
    { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }
  ];
  h += '<div class="card"><h3>' + t("المقاس والإسقاط", "Measured and projected") + "</h3>" +
    legend(lines) + svgLine(lines, { y0: B.y0 - 10, y1: hz, dec: 0 }) +
    cap(t("الخط المتصل تاريخ مقاس، والخط المتقطع إسقاط محسوب من المعدل اللي في الخانة.", "The solid line is measured history; the dashed line is a projection computed from the rate in the box.")) +
    exO({ what: [t("مسار مجموع مجموعات البيانات لو استمر بنفس المعدل.", "The path of total datasets if the same rate continued."),
                 t("زي ما تمد خط القلم على نفس الميل: بيوصلك مكان، لكن الورقة مش بتضمن إن الميل ثابت.", "Like extending a pencil line at the same slope: it reaches a place, but the paper does not promise the slope stays.")],
          where: [t("نقطة البداية " + fmtN(B.v) + " مجموعة في " + B.ym + "، من واجهات المستودعات. الباقي حساب.", "The starting point is " + fmtN(B.v) + " datasets in " + B.ym + ", from the repositories' APIs. The rest is arithmetic.")],
          why: [t("عشان تشوف أثر معدل معين بسرعة قبل ما تعتمد عليه.", "So you see what a given rate produces before relying on it.")] }) + "</div>";

  var yEnd = proj[proj.length - 1];
  var gain = yEnd[1] - B.v;
  var need = state.simTarget === null ? Math.round(B.v * 1.5 / 1000) * 1000 : state.simTarget;
  var yearsN = hz - B.y0;
  var rNeed = yearsN > 0 ? Math.pow(need / B.v, 1 / yearsN) - 1 : null;
  h += '<div class="card"><h3>' + t("نتيجة الحساب", "The result") + "</h3>" +
    figs([
      [t("نقطة البداية", "Starting point"), fmtN(B.v), t("مجموعة", "datasets"), B.ym + t(" · مقاس", " · measured")],
      [t("المعدل المستخدم", "Rate used"), (rate * 100).toFixed(2) + "%", t("في السنة", "per year"), t("معدل مقاس: " + (B.rate * 100).toFixed(2) + "%", "measured rate: " + (B.rate * 100).toFixed(2) + "%")],
      [t("في " + hz, "In " + hz), fmtN(yEnd[1]), t("مجموعة (إسقاط)", "datasets (projection)"), t("إسقاط", "projection")],
      [t("الزيادة عن البداية", "Gain over start"), fmtN(gain), t("مجموعة", "datasets"), t("إسقاط", "projection")],
      [t("المعدل المطلوب للهدف", "Rate needed for target"), rNeed === null ? "—" : (rNeed * 100).toFixed(2) + "%", t("في السنة", "per year"),
       t("للوصول لـ" + fmtN(need) + " في " + hz, "to reach " + fmtN(need) + " by " + hz)]
    ]) +
    formula("V(t) = V0 × (1 + r)^(t − t0)\n" +
      "V0 = " + fmtN(B.v) + "  (t0 = " + B.y0 + ", measured)\n" +
      "r  = " + rate.toFixed(6) + "  (" + (rate * 100).toFixed(2) + "% per year)\n" +
      "     measured from deposits only: " + fmtN(B.adj) + " / " + fmtN(B.adjPrev) + " - 1\n" +
      "     (re-count jumps of " + fmtN(shiftTotal()) + " datasets removed)\n" +
      "V(" + hz + ") = " + fmtN(B.v) + " × (1 + " + rate.toFixed(6) + ")^" + yearsN + " = " + fmtN(yEnd[1]) + "\n" +
      "r needed = (" + fmtN(need) + " ÷ " + fmtN(B.v) + ")^(1/" + yearsN + ") − 1 = " +
      (rNeed === null ? "—" : (rNeed * 100).toFixed(2) + "% per year")) +
    concl(t("لو استمر المعدل الحالي (" + (rate * 100).toFixed(2) + "% في السنة)، يبقى المجموع حوالي " + fmtN(yEnd[1]) + " مجموعة في " + hz +
      "؛ وللوصول لـ" + fmtN(need) + " في نفس السنة يلزم معدل " + (rNeed === null ? "—" : (rNeed * 100).toFixed(2) + "%") + ". الرقمين حساب، مش منشورين.",
      "At the current rate (" + (rate * 100).toFixed(2) + "% a year) the total would be about " + fmtN(yEnd[1]) + " datasets in " + hz +
      "; reaching " + fmtN(need) + " by then would need " + (rNeed === null ? "—" : (rNeed * 100).toFixed(2) + "%") + " a year. Both figures are arithmetic, not published values.")) +
    exO({ what: [t("نتيجة المعادلة بأرقامها، والمعدل المطلوب لهدف تحدده.", "The formula's result with its numbers, and the rate a chosen target needs."),
                 t("زي ما تحسب: لو مشيت بنفس السرعة هتوصل امتى، ولو عايز توصل قبل كده يبقى تسرع قد إيه.", "Like working out when you arrive at this speed, and how much faster you must go to arrive earlier.")],
          where: [t("نقطة البداية مقاسة، وكل ما بعدها محسوب في نفس اللحظة من الخانات اللي فوق.", "The starting point is measured; everything after it is computed at render time from the boxes above.")],
          why: [t("عشان تعرف حجم الجهد المطلوب لهدف معين، بدل رقم متفائل بلا حساب.", "So you know the effort a target implies, instead of an optimistic number with no arithmetic.")] }) + "</div>";
  return h + simRepos(hz, B) + simTable(B, hz);
}
function simTable(B, hz) {
  var rates = [B.rate / 2, B.rate, B.rate * 2];
  var rows = rates.map(function (r) {
    return [pct(r * 100, 2), fmtN(projAt(B.v, r, B.y0, 2027)), fmtN(projAt(B.v, r, B.y0, 2030)), fmtN(projAt(B.v, r, B.y0, 2035))];
  });
  return '<div class="card"><h3>' + t("جدول السيناريوهات", "The scenario table") + "</h3>" +
    tbl([t("المعدل السنوي", "Annual rate"), "2027", "2030", "2035"], rows) +
    cap(t("كل قيمة إسقاط محسوب من " + fmtN(B.v) + " في " + B.y0 + "، وليس رقماً منشوراً.", "Every value is a projection computed from " + fmtN(B.v) + " in " + B.y0 + ", not a published figure.")) +
    exO({ what: [t("نفس المعدلات الثلاثة على ثلاثة آفاق زمنية.", "The same three rates over three horizons."),
                 t("زي جدول رحلات: نفس الطريق، سرعات مختلفة، مواعيد مختلفة.", "Like a timetable: same road, different speeds, different arrivals.")],
          where: [t("نقطة البداية مقاسة، والباقي حساب في نفس اللحظة.", "The starting point is measured and the rest is computed at render time.")],
          why: [t("عشان تقارن أثر المعدل على المدى القصير والطويل في جدول واحد.", "So you compare the rate's effect over the short and long run in one table.")] }) + "</div>";
}
function simRepos(hz, B) {
  var L = launches(), last = L[L.length - 1];
  var add = repoRate();
  var n0 = INST.length, yearsN = hz - last[0];
  var proj = [];
  for (var y = last[0]; y <= hz; y++) proj.push([y, n0 + add * (y - last[0])]);
  var hist = L.filter(function (r) { return r[0] >= last[0] - 10; }).map(function (r) { return [r[0], r[2]]; });
  var lines = [
    { label: t("مقاس", "Measured"), color: COLORS[0], pts: hist },
    { label: t("إسقاط", "Projection"), color: COLORS[2], pts: proj, dash: true }
  ];
  return '<div class="card"><h3>' + t("المستودعات نفسها إلى " + hz, "The repositories themselves to " + hz) + "</h3>" +
    legend(lines) + svgLine(lines, { y0: last[0] - 10, y1: hz, dec: 0 }) +
    figs([
      [t("مستودعات اليوم", "Repositories today"), fmtN(n0), t("مستودعاً", "repositories"), String(last[0])],
      [t("متوسط الإضافات 2021–" + last[0], "Average additions 2021–" + last[0]), add.toFixed(1), t("في السنة", "per year"), t("من سنوات التأسيس", "from launch years")],
      [t("في " + hz, "In " + hz), fmtN(n0 + add * yearsN), t("مستودعاً (إسقاط)", "repositories (projection)"), t("إسقاط", "projection")]
    ]) +
    formula("N(t) = N0 + a × (t − t0)\n" +
      "N0 = " + n0 + "  (t0 = " + last[0] + ", from the registry)\n" +
      "a  = " + add.toFixed(3) + " repositories per year (2021-" + last[0] + ")\n" +
      "N(" + hz + ") = " + n0 + " + " + add.toFixed(3) + " × " + yearsN + " = " + fmtN(n0 + add * yearsN)) +
    concl(t("بمتوسط " + add.toFixed(1) + " مستودعاً جديداً في السنة، تصل القائمة إلى حوالي " + fmtN(n0 + add * yearsN) +
      " مستودعاً في " + hz + ". ده إسقاط جمعي، مش نمو مركّب، لأن المستودعات بتتضاف بالعدد مش بالنسبة.",
      "At " + add.toFixed(1) + " new repositories a year the list would reach about " + fmtN(n0 + add * yearsN) +
      " in " + hz + ". This is an additive projection, not compound growth, because repositories are added by count, not by percentage.")) +
    exO({ what: [t("عدد المستودعات لو استمرت الإضافات بمتوسط آخر خمس سنوات.", "How many repositories there would be if additions kept the last five years' average."),
                 t("زي ما تتوقع فروع سلسلة بتفتح فرعين كل سنة: جمع، مش نسبة.", "Like expecting the branches of a chain that opens two a year: addition, not percentage.")],
          where: [t("سنوات التأسيس من القائمة الرسمية، والإسقاط حساب.", "Launch years from the official list, and the projection is arithmetic.")],
          why: [t("عشان تفرّق بين نمو الأعداد ونمو البيانات: الاتنين مش نفس المنحنى.", "So you keep growth in numbers apart from growth in data: they are not the same curve.")] }) + "</div>";
}

/* ============================================================================
   Part 9: analyses — registration and rendering
   ========================================================================== */
var SECS = [], ANA = [];
function sec(id, ar, en) { SECS.push({ id: id, ar: ar, en: en }); }
function ana(o) {
  o.n = ANA.length + 1;
  o.inds = o.inds || [];
  ANA.push(o);
}
function anaBody(a) {
  var r;
  try { r = a.run(); } catch (e) { ERRORS.push("analysis " + a.n + ": " + e.message); return note(t("تعذّر حساب هذا التحليل.", "This analysis could not be computed.")); }
  if (!r) return "";
  var h = "";
  if (r.html) h += r.html;
  if (r.f) h += formula(r.f);
  if (r.as) h += '<p class="tiny muted" style="margin-top:8px"><b>' + t("الافتراض: ", "Assumption: ") + "</b>" + r.as + "</p>";
  if (r.cn) h += concl(r.cn);
  return h;
}
function anaExplain(a) {
  return explainHtml(a.ex);
}
function anaCard(a) {
  return '<section class="ana" id="a' + a.n + '" data-n="' + a.n + '" data-sec="' + a.sec + '">' +
    '<div class="ana-h"><span class="ana-n" aria-hidden="true">' + a.n + "</span>" +
    '<div><h4 class="ana-t">' + esc(t(a.t[0], a.t[1])) + "</h4>" +
    '<div class="ana-s">' + esc(t(a.s[0], a.s[1])) + "</div></div></div>" +
    '<div class="ana-b">' + anaBody(a) + "</div>" + anaExplain(a) + "</section>";
}
function normQ(s) {
  return String(s || "").toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim();
}
function viewAnalyses() {
  var h = "<h2>" + t("التحليلات المرقّمة", "Numbered analyses") + "</h2>" +
    '<p class="lede">' + t("كل تحليل بيحسب أرقامه من اللقطة المخزّنة، وبيعرض المعادلة بأرقامها والافتراض والخلاصة. مفيش استنتاج عن الأسباب.",
      "Each analysis computes its figures from the stored snapshot and shows the formula with its numbers, the assumption and the conclusion. None of them infers causes.") + "</p>" + ex("screen:analyses");
  h += '<div class="card"><div class="controls"><div class="ctl-row"><div class="fld" style="flex:1 1 320px">' +
    '<label for="anaQ">' + t("ابحث في التحليلات", "Search the analyses") + "</label>" +
    '<input id="anaQ" type="search" value="' + esc(state.anaQ) + '" placeholder="' +
    esc(t("مثال: مصر، هارفارد، تغطية، 12", "e.g. Egypt, Harvard, coverage, 12")) + '" style="width:100%"></div></div>' +
    '<div class="ctl-notes">' + ex("ctl:export") + "</div></div>";
  h += '<div class="toc">';
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="toc-s"><div class="toc-h">' + esc(t(s.ar, s.en)) + " · " + list.length + '</div><div class="toc-l">' +
      list.map(function (a) { return '<a href="#a' + a.n + '" data-goto="' + a.n + '"><span class="toc-n">' + a.n + "</span>" + esc(t(a.t[0], a.t[1])) + "</a>"; }).join("") +
      "</div></div>";
  });
  h += "</div></div>";
  SECS.forEach(function (s) {
    var list = ANA.filter(function (a) { return a.sec === s.id; });
    if (!list.length) return;
    h += '<div class="sec-h"><h3>' + esc(t(s.ar, s.en)) + '</h3><span><bdi>' + list[0].n + "–" + list[list.length - 1].n + "</bdi></span></div>";
    list.forEach(function (a) {
      a._q = normQ([a.n, a.t[0], a.t[1], a.s[0], a.s[1]].join(" "));
      h += anaCard(a);
    });
  });
  return h;
}
function applyAnaFilter() {
  var q = normQ(state.anaQ);
  ANA.forEach(function (a) {
    var card = el("a" + a.n); if (!card) return;
    card.style.display = (!q || (a._q && a._q.indexOf(q) >= 0)) ? "" : "none";
  });
  document.querySelectorAll(".sec-h").forEach(function (sh) {
    var nx = sh.nextElementSibling, any = false;
    while (nx && nx.classList && nx.classList.contains("ana")) {
      if (nx.style.display !== "none") any = true;
      nx = nx.nextElementSibling;
    }
    sh.style.display = any ? "" : "none";
  });
}

/* ============================================================================
   Part 10: sources and method
   ========================================================================== */
function failGroups() {
  var g = {};
  INST.forEach(function (x) {
    if (x.ds_src === "api") return;
    if (x.ds_src === "api" || x.ds_src === "registry" || x.ds_src === "page") return;
    var e = x.err || "none";
    var k = /403/.test(e) ? t("رفض 403 (حماية آلية)", "HTTP 403 (automated access refused)")
      : /not-json|no-count|Anubis|bot/i.test(e) ? t("صفحة غير JSON أو حائط روبوتات", "non-JSON page or bot wall")
      : /timeout|Timeout|timed out/i.test(e) ? t("لا يستجيب", "no response")
      : /Name or service|No address|No route|Network is unreachable|nodename/i.test(e) ? t("اسم النطاق لا يُحلّ", "hostname does not resolve")
      : /SSL|CERTIFICATE/i.test(e) ? t("شهادة أمان غير صالحة", "invalid security certificate")
      : /reset by peer|RemoteDisconnected/i.test(e) ? t("قطع الاتصال", "connection reset")
      : /50\d/.test(e) ? t("خطأ في الخادم", "server error")
      : /404/.test(e) ? t("مسار الواجهة غير موجود", "API path not found")
      : t("بدون رقم في أي مصدر", "no figure in any source");
    (g[k] = g[k] || []).push(x.name);
  });
  return g;
}
function viewSources() {
  var g = failGroups(), keys = Object.keys(g).sort(function (a, b) { return g[b].length - g[a].length; });
  var h = "<h2>" + t("المصادر والمنهج", "Sources and method") + "</h2>" +
    '<p class="lede">' + t("مين نشر البيانات، إزاي اتسحبت، وإيه اللي المستودعات رفضت ترد عليه.", "Who published the data, how it was downloaded, and what the repositories refused to answer.") + "</p>" + ex("screen:sources");
  h += '<div class="card"><h3>' + t("المصدر", "The source") + "</h3>" +
    '<ul class="assump">' +
    "<li><span class=\"k\">" + t("الناشر", "Publisher") + '</span><span class="val">' + esc(t(META.publisher_ar, META.publisher_en)) + "</span></li>" +
    '<li><span class="k">' + t("الصفحة", "Page") + '</span><span class="val"><a href="' + esc(META.source_page) + '" target="_blank" rel="noopener">' + esc(META.source_page) + "</a></span></li>" +
    '<li><span class="k">' + t("دليل الواجهة البرمجية", "API guide") + '</span><span class="val"><a href="' + esc(META.api_doc) + '" target="_blank" rel="noopener">' + esc(META.api_doc) + "</a></span></li>" +
    '<li><span class="k">' + t("تاريخ سحب اللقطة", "Snapshot taken") + '</span><span class="val">' + esc(META.retrieved_utc) + "</span></li>" +
    '<li><span class="k">' + t("المستودعات في القائمة", "Repositories in the list") + '</span><span class="val">' + INST.length + " " + t("في " + Object.keys(CN).length + " دولة", "in " + Object.keys(CN).length + " countries") + "</span></li>" +
    '<li><span class="k">' + t("مستودعات ردّت على الواجهة", "Repositories that answered") + '</span><span class="val">' + live().length + " / " + INST.length + "</span></li>" +
    '<li><span class="k">' + t("سلاسل شهرية متاحة", "Monthly series available") + '</span><span class="val">' + INST.filter(function (x) { return x.monthly; }).length + " " + t("مستودعاً", "repositories") + "</span></li>" +
    "</ul>" + exO({ what: [t("بيانات المصدر كما هي معلنة: مين الناشر، وأي صفحة، وأي واجهة، وإمتى اتسحبت.", "The source facts as stated: who publishes, which page, which API, and when it was retrieved."),
                         t("زي ما تكتب على ظهر صورة: المكان والتاريخ.", "Like writing the place and date on the back of a photograph.")],
                  where: [t("صفحة المشروع ودليل الواجهة المذكورين فوق.", "The project page and the API guide linked above.")],
                  why: [t("عشان أي حد يقدر يرجع لنفس المصدر ويتحقق.", "So anyone can go back to the same source and check.")] }) + "</div>";

  h += '<div class="card"><h3>' + t("الترخيص", "Licence") + "</h3>" +
    '<ul class="assump">' +
    '<li><span class="k">' + t("موقع المشروع (نص الصفحة والقائمة)", "The project site (page text and list)") + '</span><span class="val">' + t("لا يعلن الموقع ترخيصاً لنص الصفحة ولا لقائمة المستودعات؛ استُخدمت هنا كدليل حقائق مع نسبة المصدر إلى المشروع.", "The site states no licence for its page text or the repository list; they are used here as a factual directory with the source attributed to the project.") + "</span></li>" +
    '<li><span class="k">' + t("برنامج داتافيرس", "The Dataverse software") + '</span><span class="val">' + t("Apache، كما يعلنه المشروع على صفحته الرئيسية.", "Apache, as the project states on its home page.") + "</span></li>" +
    '<li><span class="k">' + t("كل مجموعة بيانات", "Each dataset") + '</span><span class="val">' + t("ترخيصها الخاص كما يعلنه المستودع؛ التطبيق لا يعيد توزيع محتوى أي مجموعة، بل أرقاماً وصفية فقط.", "Its own licence as the repository states it; the app redistributes no dataset content, only descriptive counts.") + "</span></li>" +
    '<li><span class="k">' + t("الاستخدام التجاري", "Commercial use") + '</span><span class="val">' + t("بيختلف من مستودع لمستودع ومن مجموعة لمجموعة: لازم ترجع لترخيص المجموعة نفسها قبل أي استخدام تجاري.", "Varies by repository and by dataset: check the dataset's own licence before any commercial use.") + "</span></li>" +
    "</ul>" + exO({ what: [t("الترخيص بيقول إيه مسموح تعمله بالبيانات، وده بيختلف بين القائمة والبرنامج والمجموعة.", "The licence says what you may do with the data, and it differs between the list, the software, and each dataset."),
                         t("زي ما تستأجر شقة: العقد بيقول تنام فيها ولا تأجّرها.", "Like renting a flat: the contract says whether you may live in it or sublet it.")],
                  where: [t("صفحة المشروع للقائمة، وملف الترخيص للبرنامج، وميتاداتا كل مجموعة لترخيصها.", "The project page for the list, the licence file for the software, and each dataset's metadata for its own licence.")],
                  why: [t("عشان ماتستخدمش بيانات في شغل تجاري من غير إذن صريح.", "So you do not use data commercially without explicit permission.")] }) + "</div>";
  return h + sourcesApi(g, keys);
}
function sourcesApi(g, keys) {
  var h = '<div class="card"><h3>' + t("المسار الفعلي لكل رقم", "The actual path of every figure") + "</h3>" +
    '<ul class="plain">' +
    "<li><code>GET https://dataverse.org/explore/</code> · " + t("قائمة المستودعات، الدولة، سنة التأسيس، القارة", "the repository list, country, launch year, continent") + "</li>" +
    "<li><code>GET {repository}/api/info/version</code> · " + t("إصدار البرنامج في كل مستودع", "software version in each repository") + "</li>" +
    "<li><code>GET {repository}/api/info/metrics/datasets</code> · " + t("عدد مجموعات البيانات المنشورة", "published dataset count") + "</li>" +
    "<li><code>GET {repository}/api/info/metrics/files</code> · <code>/downloads</code> · " + t("الملفات والتنزيلات", "files and downloads") + "</li>" +
    "<li><code>GET {repository}/api/info/metrics/datasets/monthly</code> · " + t("السلسلة الشهرية التراكمية", "the cumulative monthly series") + "</li>" +
    "<li><code>GET {repository}/api/search?q=*&amp;type=dataset&amp;per_page=0&amp;fq=country:Egypt</code> · " + t("مجموعات البيانات التي تذكر مصر (وكذلك السعودية والمغرب والأردن وتركيا وجنوب أفريقيا ولبنان)", "datasets naming Egypt (and Saudi Arabia, Morocco, Jordan, Turkey, South Africa, Lebanon)") + "</li>" +
    "<li><code>GET {repository}/api/search?q=Egypt&amp;type=dataset&amp;per_page=0</code> · " + t("قياس ثانٍ أوسع: أي مجموعة يذكر نصها مصر", "a second, looser measure: any dataset whose text mentions Egypt") + "</li>" +
    "</ul>" + cap(t("كل الطلبات نُفّذت في " + META.retrieved_utc.slice(0, 10) + "، مرة واحدة لكل مستودع، بدون أي تعديل على الردود.", "All requests ran on " + META.retrieved_utc.slice(0, 10) + ", once per repository, with no change to the responses.")) +
    exO({ what: [t("المسار البرمجي الكامل لكل رقم في التطبيق.", "The full programmatic path of every figure in the app."),
                 t("زي وصفة طبية مكتوبة: تقدر تعيدها حرفياً.", "Like a written prescription: you can repeat it exactly.")],
          where: [t("كل سطر هو طلب واحد فعلي اتكرر على كل مستودع.", "Each line is one real request repeated for every repository.")],
          why: [t("عشان التحقق يبقى ممكن من غير ما تسأل حد.", "So verification is possible without asking anyone.")] }) + "</div>";

  h += '<div class="card"><h3>' + t("ما لم نستطع قياسه، ولماذا", "What we could not measure, and why") + "</h3>" +
    tbl([t("السبب", "Reason"), t("مستودعات", "Repositories")], keys.map(function (k) { return [esc(k), g[k].length]; })) +
    '<div class="scroll" style="margin-top:12px">' + tbl([t("المستودع", "Repository"), t("الدولة", "Country"), t("السبب", "Reason")],
      keys.reduce(function (acc, k) { return acc.concat(g[k].map(function (n) { return [esc(n), t(cAr((INST.filter(function (x) { return x.name === n; })[0] || {}).country || ""), (INST.filter(function (x) { return x.name === n; })[0] || {}).country || ""), esc(k)]; })); }, [])) + "</div>" +
    exO({ what: [t("قائمة كل مستودع لم نأخذ منه رقماً، مع السبب المسجّل.", "Every repository we took no figure from, with the recorded reason."),
                 t("زي ما تكتب على الباب: «مقفول»، بدل ما تفترض إنه فاضي.", "Like writing closed on the door instead of assuming the room is empty.")],
          where: [t("من سجل الطلبات نفسه، بدون تفسير من عندنا.", "From the request log itself, with no interpretation of our own.")],
          why: [t("عشان تعرف بالظبط حجم الجزء الغائب من الصورة.", "So you know exactly how much of the picture is missing.")] }) + "</div>";

  var lim = [
    t("الرقم الإجمالي لمجموعات البيانات حد أدنى موثّق: " + live().length + " مستودعاً مقاساً من واجهتها، وهارفارد من صفحة المشروع، وأرقام من القائمة، والباقي غير متاح.",
      "The total dataset figure is a documented minimum: " + live().length + " repositories measured from their API, Harvard from the project page, figures from the list, and the rest unavailable."),
    t("مجموعة البيانات المنسوبة لدولة هي التي تسمّيها في التغطية الجغرافية؛ مجموعة تغطي خمسين دولة تُحسب في الخمسين، فلا تُجمع هذه الأرقام كأنها دول منفصلة.",
      "A dataset attributed to a country is one naming it in geographic coverage; a dataset covering fifty countries counts in all fifty, so these figures must not be added as if they were separate countries."),
    t("السلسلة الشهرية تُعدّ حسب شهر النشر المسجّل في الميتاداتا، وبعض الأرشيفات تؤرّخ بياناتها القديمة، فتبدأ سلاسلها قبل 2006.",
      "The monthly series counts by the publication month recorded in metadata, and some archives backdate older material, so their series begin before 2006."),
    t("لا يوجد مستودع داتافيرس في مصر. ما هنا عن مصر هو بيانات عن مصر محفوظة في مستودعات خارجها، وليس بنية تحتية مصرية.",
      "There is no Dataverse repository in Egypt. What appears here about Egypt is data about Egypt held in repositories elsewhere, not Egyptian infrastructure."),
    t("الأرقام تتغير كل يوم: أي رقم هنا يخص يوم " + META.retrieved_utc.slice(0, 10) + " فقط.",
      "The numbers change daily: every figure here belongs to " + META.retrieved_utc.slice(0, 10) + " only."),
    t("القياس النصّي الثاني (q=Egypt) أوسع من فلتر الدولة، والفرق بينهما يقيس جودة الميتاداتا أكثر مما يقيس حجم البيانات.",
      "The second, text-based measure (q=Egypt) is wider than the country filter, and the gap between them measures metadata quality more than data volume.")
  ];
  h += '<div class="card"><h3>' + t("حدود يجب معرفتها", "Limits you should know") + "</h3>" +
    '<ul class="plain">' + lim.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
    '<p style="margin-top:12px"><button type="button" class="dl" data-csv="sources">' + t("تنزيل كل المستودعات CSV", "Download all repositories CSV") + "</button></p>" +
    exO({ what: [t("الحدود اللي لازم تعرفها قبل ما تبني قراراً على أي رقم هنا.", "The limits you must know before building a decision on any figure here."),
                 t("زي التحذيرات على علبة دواء: مش لتخويفك، لكن عشان تستخدمها صح.", "Like the warnings on a medicine box: not to scare you, but to use it correctly.")],
          where: [t("مكتوبة من طبيعة البيانات نفسها، وكل حد منها مرتبط بتحليل معين.", "Written from the nature of the data itself, and each limit ties to a specific analysis.")],
          why: [t("عشان ما تقارنش رقمين مختلفين في المعنى كأنهم واحد.", "So you do not compare two figures with different meanings as if they were one.")] }) + "</div>";
  return h;
}

/* ============================================================================
   Part 11: CSV, render loop, events, boot
   ========================================================================== */
function csvDownload(name, rows) {
  var body = rows.map(function (r) {
    return r.map(function (c) {
      var s = (c === null || c === undefined) ? "" : String(c);
      return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    }).join(",");
  }).join("\r\n");
  var blob = new Blob(["\ufeff" + body], { type: "text/csv;charset=utf-8" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  toast(t("تم تنزيل الملف", "File downloaded"));
}
function csvRows(which) {
  var rows = [];
  if (which === "series") {
    rows.push(["year", "series", "value", "change_from_previous_year"]);
    var kind = state.ser, label = kind === "inst" ? "repositories_cumulative" : kind === "yearly" ? "new_datasets_per_year_as_published"
      : kind === "yeardep" ? "new_deposits_per_year" : kind === "dep" ? "datasets_cumulative_without_recounts" : "datasets_cumulative";
    yearlySeries(kind).forEach(function (r) { rows.push([r[0], label, r[1], r[2]]); });
    return rows;
  }
  if (which === "compare") {
    rows.push(["country", "repositories", "repositories_measured", "datasets_measured", "datasets_listing_country", "repositories_holding_them", "per_10000_datasets"]);
    PEERLIST.forEach(function (c) {
      var o = CN[c] || { n: 0, ds: 0, measured: 0 };
      rows.push([c, o.n, o.measured, o.ds, peerTotal(c), peerHolders(c), o.ds > 0 ? (peerTotal(c) / o.ds * 10000).toFixed(1) : ""]);
    });
    return rows;
  }
  rows.push(["repository", "country", "continent", "since", "url", "datasets", "figure_source", "files", "downloads", "version",
             "datasets_listing_egypt", "text_mentions_egypt", "monthly_series_months", "probe_status"]);
  INST.forEach(function (x) {
    rows.push([x.name, x.country, x.continent, x.since, x.url, x.ds === null ? "" : x.ds, x.ds_src || "none",
               x.files === null ? "" : x.files, x.downloads === null ? "" : x.downloads, x.version || "",
               (x.by_country && x.by_country.Egypt !== undefined) ? x.by_country.Egypt : "",
               (x.text_egypt === undefined || x.text_egypt === null) ? "" : x.text_egypt,
               x.monthly ? x.monthly.length : "", x.probe || ""]);
  });
  return rows;
}
function toast(msg) {
  var x = el("toast"); if (!x) return;
  x.textContent = msg; x.classList.add("on");
  setTimeout(function () { x.classList.remove("on"); }, 1800);
}
function render() {
  renderTabs(); renderHead();
  var v = el("view"); if (!v) return;
  var h = "";
  try {
    if (state.screen === "overview") h = viewOverview();
    else if (state.screen === "series") h = viewSeries();
    else if (state.screen === "compare") h = viewCompare();
    else if (state.screen === "simulate") h = viewSimulate();
    else if (state.screen === "analyses") h = viewAnalyses();
    else h = viewSources();
  } catch (e) {
    ERRORS.push("render " + state.screen + ": " + e.message);
    h = note(t("تعذّر عرض هذه الشاشة: ", "This screen could not be drawn: ") + esc(e.message));
  }
  v.innerHTML = h;
  renderFoot();
  if (state.screen === "analyses") applyAnaFilter();
  setHash();
  if (state.jump) {
    var card = el("a" + state.jump);
    if (card) card.scrollIntoView({ block: "start" });
    state.jump = null;
  }
}
document.addEventListener("click", function (ev) {
  var b = ev.target.closest ? ev.target.closest("[data-tab],[data-lang],[data-csv],[data-goto],[data-reset]") : null;
  if (!b) return;
  if (b.hasAttribute("data-tab")) { state.screen = b.getAttribute("data-tab"); render(); window.scrollTo(0, 0); return; }
  if (b.hasAttribute("data-lang")) { setLang(b.getAttribute("data-lang")); return; }
  if (b.hasAttribute("data-csv")) {
    var w = b.getAttribute("data-csv");
    csvDownload("dataverse-" + w + "-" + META.retrieved_utc.slice(0, 10) + ".csv", csvRows(w));
    return;
  }
  if (b.hasAttribute("data-goto")) {
    var n = b.getAttribute("data-goto"), c2 = el("a" + n);
    if (c2) c2.scrollIntoView({ block: "start" });
    return;
  }
  if (b.hasAttribute("data-reset")) { state.simRate = null; render(); return; }
});
document.addEventListener("change", function (ev) {
  var x = ev.target;
  if (x.id === "serSel") { state.ser = x.value; render(); return; }
  if (x.id === "fromSel") { state.from = Number(x.value); render(); return; }
  if (x.id === "cmpSel") { state.cmp = x.value; render(); return; }
  if (x.id === "simHz") { state.simHz = Number(x.value); render(); return; }
  if (x.id === "simRate") { var v = Number(x.value); state.simRate = isFinite(v) ? v / 100 : null; render(); return; }
  if (x.id === "simTarget") { var t2 = Number(x.value); state.simTarget = (isFinite(t2) && t2 > 0) ? t2 : null; render(); return; }
  if (x.hasAttribute("data-deflang2")) { setDefLang(x.value); return; }
});
document.addEventListener("input", function (ev) {
  if (ev.target.id === "anaQ") { state.anaQ = ev.target.value; applyAnaFilter(); }
});
window.addEventListener("hashchange", function () { readHash(); render(); });

/* ---------------- self-test ---------------- */
function selfTest() {
  var rep = { errors: [], steps: 0, langs: {}, counts: {} };
  var tabIds = TABS.map(function (x) { return x.id; });
  ["ar", "en"].forEach(function (lg) {
    LANG = lg; render();
    var r = { screens: {}, analyses: 0, details: 0, charts: 0, tables: 0 };
    tabIds.forEach(function (id) {
      state.screen = id; render();
      var v = el("view"), txt = v.textContent || "";
      r.screens[id] = { chars: txt.length, charts: v.querySelectorAll("svg.chart").length,
                        tables: v.querySelectorAll("table").length, expl: v.querySelectorAll("details.explain").length };
      r.charts += v.querySelectorAll("svg.chart").length;
      r.tables += v.querySelectorAll("table").length;
      rep.steps++;
    });
    state.screen = "analyses"; render();
    ANA.forEach(function (a) {
      var card = el("a" + a.n);
      if (card && (card.textContent || "").length > 120) r.analyses++;
      if (card) r.details += card.querySelectorAll("details.explain").length;
    });
    document.querySelectorAll("details.explain").forEach(function (x) { x.open = true; rep.steps++; });
    var q = el("anaQ");
    if (q) { q.value = "مصر"; q.dispatchEvent(new Event("input", { bubbles: true })); rep.steps++; }
    state.screen = "series"; render();
    ["net", "yearly", "inst"].forEach(function (k) {
      var s = el("serSel"); if (s) { s.value = k; s.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    });
    var fs = el("fromSel");
    if (fs) { fs.value = fs.options[fs.options.length - 1].value; fs.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    state.screen = "compare"; render();
    ["inst", "ds", "c:Egypt", "c:Saudi Arabia"].forEach(function (k) {
      var c = el("cmpSel"); if (c) { c.value = k; c.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    });
    state.screen = "simulate"; render();
    var hz = el("simHz"); if (hz) { hz.value = "2040"; hz.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var rr = el("simRate"); if (rr) { rr.value = "3.5"; rr.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var tg = el("simTarget"); if (tg) { tg.value = "900000"; tg.dispatchEvent(new Event("change", { bubbles: true })); rep.steps++; }
    var rs = document.querySelector("[data-reset]"); if (rs) { rs.click(); rep.steps++; }
    rep.langs[lg] = r;
  });
  rep.errors = ERRORS.slice();
  rep.counts = { analyses: ANA.length, sections: SECS.length, repositories: INST.length, countries: Object.keys(CN).length };
  var pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = "SELFTEST " + JSON.stringify(rep);
  document.body.appendChild(pre);
  window.__SELFTEST__ = rep;
}
function boot() {
  var m = /[?&]lang=(ar|en)/.exec(location.search);
  if (m) { LANG = m[1]; lsSet("dv.lang", LANG); }
  readHash();
  render();
  if (/[?&]selftest=1/.test(location.search)) selfTest();
}
/*__ANALYSES__*/
boot();
})();
