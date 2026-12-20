/* Money (screen id: money). Savings jars that fill as you save, a simple month of money in and out,
   and no-spend days. Everything you change is saved in the browser under "lifeMoney" (no-spend days stay on each day as d.nospend,
   so Year at a glance can show them). Starting content comes from modules.money in the planner file. */
(function () {
  var esc = C.esc, I = Icons.get, A = App;
  function st() { return C.store; }
  var T = A.T, on = A.on;
  var selMonth = null, shownF = {}, armed = {};

  function theme() { return A.P.theme; }
  function cfg() { return A.P.mod.money || {}; }
  function cur() { return cfg().currency || ''; }
  function money(n) { return C.money(n, cur()); }
  function uid(p) { return p + Math.random().toString(36).slice(2, 8); }
  function still() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function mkOf(d) { return d.getFullYear() + '-' + C.pad(d.getMonth() + 1); }

  // ---------- state ----------
  // lifeMoney: { v, jars:[{id,name,target,tone,dep:[{d,a}]}], cats:[{id,label,plan}], income, months:{'YYYY-MM':{in, out:{catId:n}}}, cfg:{key:1} }
  function M() {
    var s = st().obj('lifeMoney'), c = cfg(), B = c.budget || {};
    if (!s.v) {
      s.v = 1; s.jars = []; s.cats = []; s.months = {}; s.cfg = {};
      s.income = +B.income || 0;
      // earlier versions kept deposits by jar position and the budget by category position
      var old = st().state.jars || {};
      (c.jars || []).forEach(function (j, i) {
        s.cfg['jar:' + j.name] = 1;
        s.jars.push({ id: 'j' + i, name: j.name || 'Jar', target: +j.target || 0, tone: tone(j.color, i), dep: (old[i] || []).map(function (x) { return { d: x.d, a: +x.a || 0 }; }) });
      });
      (B.plan || []).forEach(function (p, i) { s.cfg['cat:' + p.label] = 1; s.cats.push({ id: 'c' + i, label: p.label, plan: +p.amount || 0 }); });
      var ob = st().state.budget || {};
      Object.keys(ob).forEach(function (mk) {
        var o = ob[mk] || {}, m = s.months[mk] = { out: {} };
        if (o.income !== undefined && o.income !== '') m.in = +o.income;
        Object.keys(o.out || {}).forEach(function (k) { if (s.cats[k]) m.out[s.cats[k].id] = +o.out[k] || 0; });
      });
    }
    // anything Claude adds to the planner file later still shows up (things you deleted stay deleted)
    (c.jars || []).forEach(function (j, i) {
      if (s.cfg['jar:' + j.name]) return; s.cfg['jar:' + j.name] = 1;
      s.jars.push({ id: uid('j'), name: j.name || 'Jar', target: +j.target || 0, tone: tone(j.color, s.jars.length), dep: [] });
    });
    (B.plan || []).forEach(function (p) {
      if (s.cfg['cat:' + p.label]) return; s.cfg['cat:' + p.label] = 1;
      s.cats.push({ id: uid('c'), label: p.label, plan: +p.amount || 0 });
    });
    return s;
  }
  function tone(c, i) { return C.COLORS.indexOf(c) >= 0 ? c : ['blue', 'peach', 'sage', 'lilac', 'pink', 'sand'][i % 6]; }
  function saved(j) { return j.dep.reduce(function (s, x) { return s + (+x.a || 0); }, 0); }
  function frac(j) { return j.target > 0 ? Math.max(0, Math.min(1, saved(j) / j.target)) : 0; }
  function monthRec(s, mk, make) { if (!s.months[mk] && make) s.months[mk] = { out: {} }; return s.months[mk] || { out: {} }; }
  function inOf(s, mk) { var m = s.months[mk]; return m && m.in != null && m.in !== '' ? +m.in : (s.months[mk] || mk <= mkOf(C.today()) ? s.income : 0); }
  function outOf(s, mk) { var m = s.months[mk], t = 0; if (!m) return 0; Object.keys(m.out || {}).forEach(function (k) { t += +m.out[k] || 0; }); return t; }
  function hasMonth(s, mk) { return !!s.months[mk] || mk === mkOf(C.today()); }

  // ---------- no-spend days ----------
  function ns(iso) { var d = A.day(iso); return !!(d && d.nospend); }
  function streak() {
    var t = C.today(), n = 0;
    for (var i = ns(C.todayIso()) ? 0 : 1; i < 400; i++) { if (ns(C.iso(C.addDays(t, -i)))) n++; else break; }
    return n;
  }
  function bestStreak() {
    var t = C.today(), d = C.parse(t.getFullYear() + '-01-01'), best = 0, c = 0;
    for (var i = 0; i < 366; i++) { var x = C.addDays(d, i); if (x > t) break; if (ns(C.iso(x))) { c++; if (c > best) best = c; } else c = 0; }
    return best;
  }

  // ---------- art: one container per theme ----------
  var COIN = '<g class="mn-coin-g"><ellipse rx="9" ry="3.6" class="mn-coin-e"/><ellipse rx="9" ry="3.6" cy="-2.4" class="mn-coin-t"/></g>';
  function coins(n, base, left, right) {
    var out = '';
    for (var i = 0; i < n; i++) {
      var row = Math.floor(i / 4), col = i % 4, x = left + 9 + col * ((right - left - 18) / 3) + (row % 2 ? 5 : 0) + (C.hash('c' + i) - .5) * 4, y = base - row * 4.6;
      out += '<g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + ((C.hash('r' + i) - .5) * 14).toFixed(0) + ')">' + COIN + '</g>';
    }
    return out;
  }
  function jarArt(j, k) {
    var id = 'mnj' + k, f = frac(j), nc = Math.min(12, Math.ceil(f * 12)), th = theme();
    if (th === 'summit') {
      return '<svg class="mn-art mn-lantern" viewBox="0 0 120 170" aria-hidden="true"><defs>' +
        '<clipPath id="' + id + 'c"><rect x="32" y="46" width="56" height="94" rx="3"/></clipPath>' +
        '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:#FFD48A"/><stop offset=".55" style="stop-color:#F0964A"/><stop offset="1" style="stop-color:#C9602C"/></linearGradient>' +
        '<radialGradient id="' + id + 'h"><stop offset="0" style="stop-color:rgba(255,190,110,.55)"/><stop offset="1" style="stop-color:rgba(255,190,110,0)"/></radialGradient></defs>' +
        '<ellipse class="mn-halo" cx="60" cy="96" rx="60" ry="64" fill="url(#' + id + 'h)"/>' +
        '<path d="M44 30 Q60 6 76 30" fill="none" stroke="#8FA1B3" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M36 30 H84 L90 46 H30Z" fill="#33475A" stroke="#8FA1B3" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="32" y="46" width="56" height="94" rx="3" fill="rgba(14,22,31,.55)"/>' +
        '<g clip-path="url(#' + id + 'c)"><g class="mn-fill"><rect x="20" y="0" width="80" height="160" fill="url(#' + id + 'g)"/>' +
        '<path class="mn-wave" d="M-30 0 q7.5 -3 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 V8 H-30Z" fill="#FFE2A8" opacity=".75"/>' +
        '<circle class="mn-ember e1" cx="48" cy="40" r="1.6" fill="#FFE9C2"/><circle class="mn-ember e2" cx="70" cy="60" r="1.3" fill="#FFE9C2"/><circle class="mn-ember e3" cx="58" cy="80" r="1.1" fill="#FFE9C2"/></g>' +
        '<path class="mn-flame" d="M60 112 C52 122 54 134 60 136 C66 134 68 122 60 112Z" fill="#FFF1C9" opacity=".9"/></g>' +
        '<path d="M32 46 V140 M60 46 V140 M88 46 V140" stroke="#8FA1B3" stroke-width="2.2" opacity=".9"/>' +
        '<path d="M28 140 H92 L86 154 H34Z" fill="#33475A" stroke="#8FA1B3" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M36 52 V132" stroke="#FFFFFF" stroke-width="2" opacity=".12" stroke-linecap="round"/></svg>';
    }
    if (th === 'blush') {
      var body = 'M42 24 H78 V36 Q78 42 84 46 Q102 56 102 76 V136 Q102 152 86 152 H34 Q18 152 18 136 V76 Q18 56 36 46 Q42 42 42 36Z';
      return '<svg class="mn-art mn-ink-jar" viewBox="0 0 120 170" aria-hidden="true"><defs>' +
        '<clipPath id="' + id + 'c"><path d="' + body + '"/></clipPath>' +
        '<pattern id="' + id + 'p" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0 V6" stroke="var(--ink)" stroke-width="1" opacity=".22"/></pattern></defs>' +
        '<g clip-path="url(#' + id + 'c)"><g class="mn-fill">' +
        '<path d="M10 2 Q24 -3 38 1 T66 0 T94 2 T122 0 V170 H10Z" class="mn-wash"/>' +
        '<path d="M10 2 Q24 -3 38 1 T66 0 T94 2 T122 0 V170 H10Z" fill="url(#' + id + 'p)"/></g>' +
        '<g class="mn-coins">' + coins(nc, 146, 18, 102) + '</g></g>' +
        '<path d="' + body + '" fill="none" stroke="var(--ink)" stroke-width="1.7" stroke-linejoin="round"/>' +
        '<path d="M43 25 H77 M19 78 Q19 57 37 47" fill="none" stroke="var(--ink)" stroke-width=".8" opacity=".5" transform="translate(1.2 .8)"/>' +
        '<path d="M38 14 H82 V26 H38Z" fill="var(--paper, #FFFCF8)" stroke="var(--ink)" stroke-width="1.5"/><path d="M42 18 H78 M42 22 H78" stroke="var(--ink)" stroke-width=".6" opacity=".4"/>' +
        '<path d="M30 70 V128" stroke="var(--ink)" stroke-width="1" opacity=".25" stroke-linecap="round"/>' +
        '<g class="mn-seal"><circle cx="88" cy="58" r="11" fill="#8E2F4C"/><circle cx="88" cy="58" r="7.5" fill="none" stroke="#F6D3D9" stroke-width=".9" opacity=".7"/><path d="M84 58 L87 61 L92 55" fill="none" stroke="#F6D3D9" stroke-width="1.6" stroke-linecap="round"/></g></svg>';
    }
    var mb = 'M30 40 Q18 50 18 70 V138 Q18 152 32 152 H88 Q102 152 102 138 V70 Q102 50 90 40Z';
    return '<svg class="mn-art mn-mason" viewBox="0 0 120 170" aria-hidden="true"><defs>' +
      '<clipPath id="' + id + 'c"><path d="' + mb + '"/></clipPath>' +
      '<linearGradient id="' + id + 'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--mn-liq-1)"/><stop offset="1" style="stop-color:var(--mn-liq-2)"/></linearGradient></defs>' +
      '<path d="' + mb + '" fill="rgba(255,255,255,.55)"/>' +
      '<g clip-path="url(#' + id + 'c)"><g class="mn-fill"><path class="mn-wave" d="M-30 0 q7.5 -4 15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 t15 0 V170 H-30Z" fill="url(#' + id + 'g)"/>' +
      '<circle class="mn-bub b1" cx="40" cy="30" r="2.2"/><circle class="mn-bub b2" cx="74" cy="50" r="1.6"/><circle class="mn-bub b3" cx="58" cy="70" r="1.9"/></g>' +
      '<g class="mn-coins">' + coins(nc, 146, 18, 102) + '</g></g>' +
      '<path d="' + mb + '" fill="none" stroke="var(--jar-line)" stroke-width="2.6"/>' +
      '<path d="M28 62 Q26 70 26 80 V128" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".7" fill="none"/>' +
      '<rect x="30" y="22" width="60" height="20" rx="5" fill="var(--jar-lid)"/><path d="M34 28 H86 M34 34 H86" stroke="#FFFFFF" stroke-width="1.4" opacity=".45"/>' +
      '<g class="mn-bloom"><circle cx="86" cy="22" r="5" fill="#F29EB2"/><circle cx="92" cy="18" r="5" fill="#F29EB2"/><circle cx="92" cy="26" r="5" fill="#F29EB2"/><circle cx="98" cy="22" r="5" fill="#F29EB2"/><circle cx="92" cy="22" r="3.4" fill="#F2C46A"/></g></svg>';
  }
  // the little thing that marks a no-spend day in the calendar
  function nsMark() {
    var th = theme();
    if (th === 'summit') return '<svg viewBox="0 0 20 24" aria-hidden="true"><path d="M7 4 H13 L14 7 H6Z" fill="#8FA1B3"/><rect x="6" y="7" width="8" height="11" rx="1.5" fill="#F0964A"/><path d="M10 10 C8.4 12 8.8 14.6 10 15 C11.2 14.6 11.6 12 10 10Z" fill="#FFF1C9"/><path d="M5 18 H15 L14 20 H6Z" fill="#8FA1B3"/></svg>';
    if (th === 'blush') return '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16.5 C4 12.4 3 9.6 3.6 7.6 C4.4 5 7.6 4.4 10 7 C12.4 4.4 15.6 5 16.4 7.6 C17 9.6 16 12.4 10 16.5Z" fill="#B03E5E" opacity=".85"/><path d="M6 8.2 C6.4 7.2 7.4 6.8 8.2 7.2" stroke="#FFF" stroke-width="1" fill="none" opacity=".6"/></svg>';
    return '<svg viewBox="0 0 20 22" aria-hidden="true"><path d="M10 21 V11" stroke="#6FA067" stroke-width="1.6" stroke-linecap="round"/><path d="M10 15 Q6 13 5.4 10.4 Q9 11 10 15Z" fill="#8CC07E"/><circle cx="10" cy="5" r="3.2" fill="#F29EB2"/><circle cx="6.6" cy="7.6" r="3.2" fill="#F29EB2"/><circle cx="13.4" cy="7.6" r="3.2" fill="#F29EB2"/><circle cx="10" cy="7.4" r="2.2" fill="#F2C46A"/></svg>';
  }

  // ---------- pieces ----------
  function steps(target) { return target >= 2000 ? [50, 100, 250] : target >= 400 ? [10, 25, 50] : [5, 10, 20]; }
  function jarTile(j, k) {
    var sv = saved(j), f = frac(j), left = Math.max(0, j.target - sv), full = j.target > 0 && sv >= j.target;
    var from = shownF[j.id] != null ? shownF[j.id] : 0;
    var last = j.dep.length ? j.dep[j.dep.length - 1] : null;
    return '<article class="mn-jar tone-' + j.tone + (full ? ' mn-full' : '') + '" data-jar="' + j.id + '" style="--g:' + f.toFixed(2) + '">' +
      '<button class="icon-btn mn-edit" data-act="mnJarEdit" data-id="' + j.id + '" aria-label="Edit the ' + esc(j.name) + ' jar">' + I('pen') + '</button>' +
      '<div class="mn-jarbox" style="--f:' + from.toFixed(3) + '" data-f="' + f.toFixed(3) + '">' + jarArt(j, k) + '<span class="mn-pct">' + Math.round(f * 100) + '%</span></div>' +
      '<h3 class="mn-jt">' + esc(j.name) + '</h3>' +
      '<p class="mn-jn"><b>' + money(sv) + '</b> of ' + money(j.target) + '</p>' +
      '<p class="mn-jl">' + (full ? 'Full. You did it.' : j.target ? money(left) + ' to go' : 'Set a target to watch it fill') + '</p>' +
      '<div class="mn-quick" role="group" aria-label="Add to ' + esc(j.name) + '">' + steps(j.target).map(function (v) { return '<button class="mn-chip" data-act="mnAdd" data-id="' + j.id + '" data-v="' + v + '">+' + money(v) + '</button>'; }).join('') + '</div>' +
      '<div class="mn-own"><label class="mn-sr" for="mna-' + j.id + '">Another amount for ' + esc(j.name) + '</label><input id="mna-' + j.id + '" type="number" min="0" step="any" inputmode="decimal" placeholder="Amount" data-enter="mnAddOwn" data-id="' + j.id + '"><button class="btn btn-soft" data-act="mnAddOwn" data-id="' + j.id + '">Add</button></div>' +
      '</article>';
  }
  function newJarTile(empty) {
    return '<button class="mn-jar mn-newjar" data-act="mnJarEdit" data-id="">' +
      '<span class="mn-newart" aria-hidden="true">' + I('plus') + '</span><b>' + (empty ? 'Start your first jar' : 'New jar') + '</b>' +
      '<small>' + (empty ? 'A holiday, a rainy-day fund, a new bike. Give it a name and a target.' : 'Something else you are saving for') + '</small></button>';
  }

  function chart(s, P) {
    var y = P.year, td = C.today(), nowMk = mkOf(td), cols = [], max = 1, pts = [];
    for (var m = 0; m < 12; m++) {
      var mk = y + '-' + C.pad(m + 1), has = !!s.months[mk] || mk === nowMk, i = has ? inOf(s, mk) : 0, o = has ? outOf(s, mk) : 0;
      max = Math.max(max, i, o); cols.push({ mk: mk, m: m, has: has, i: i, o: o, fut: mk > nowMk });
    }
    var html = cols.map(function (c) {
      var kept = c.i - c.o;
      if (c.has) pts.push([(c.m + .5) / 12 * 100, kept]);
      return '<button class="mn-col' + (c.mk === selMonth ? ' on' : '') + (c.fut ? ' fut' : '') + (c.mk === nowMk ? ' now' : '') + '" data-act="mnMonth" data-mk="' + c.mk + '"' +
        ' aria-label="' + C.MONTHS[c.m] + (c.has ? ': ' + money(c.i) + ' in, ' + money(c.o) + ' out' : '') + '" aria-pressed="' + (c.mk === selMonth) + '">' +
        '<span class="mn-bars"><i class="mn-bin" style="--h:' + (c.i / max * 100).toFixed(1) + '%"></i><i class="mn-bout' + (c.o > c.i ? ' over' : '') + '" style="--h:' + (c.o / max * 100).toFixed(1) + '%"></i></span>' +
        '<span class="mn-mlab">' + C.MON[c.m].slice(0, theme() === 'summit' ? 3 : 1) + '<span class="mn-mrest">' + (theme() === 'summit' ? '' : C.MON[c.m].slice(1)) + '</span></span></button>';
    }).join('');
    // Summit: what you kept each month, drawn as a ridge line over the bars
    var ridge = '';
    if (theme() === 'summit' && pts.length > 1) {
      var line = pts.map(function (p) { return p[0].toFixed(2) + ',' + (100 - Math.max(0, p[1]) / max * 100).toFixed(2); }).join(' ');
      ridge = '<svg class="mn-ridge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="' + pts[0][0].toFixed(2) + ',100 ' + line + ' ' + pts[pts.length - 1][0].toFixed(2) + ',100" class="mn-ridge-a"/><polyline points="' + line + '" class="mn-ridge-l"/></svg>';
    }
    return '<div class="mn-chart">' + ridge + html + '</div>';
  }

  function monthPanel(s) {
    var mk = selMonth, rec = monthRec(s, mk), inc = inOf(s, mk), out = outOf(s, mk), left = inc - out, mi = +mk.slice(5) - 1;
    var plan = s.cats.reduce(function (t, c) { return t + (+c.plan || 0); }, 0);
    var rows = s.cats.map(function (c) {
      var a = +(rec.out || {})[c.id] || 0, f = c.plan ? a / c.plan : (a ? 1 : 0);
      return '<div class="mn-row' + (f > 1 ? ' over' : '') + '"><button class="mn-cat" data-act="mnCatEdit" data-id="' + c.id + '" aria-label="Edit ' + esc(c.label) + '">' + esc(c.label) + '</button>' +
        '<span class="mn-track"><i style="width:' + Math.min(100, f * 100).toFixed(1) + '%"></i></span>' +
        '<input type="number" min="0" step="any" inputmode="decimal" value="' + (a || '') + '" placeholder="0" data-in="mnOut" data-id="' + c.id + '" aria-label="Spent on ' + esc(c.label) + ' in ' + C.MONTHS[mi] + '">' +
        '<small>' + (c.plan ? 'of ' + money(c.plan) : 'no plan') + '</small></div>';
    }).join('');
    var mood = left < 0 ? 'A bit over this month. That happens; next month is a fresh page.' : out === 0 ? 'Nothing logged yet. Type what went out next to each line.' : left > inc * .2 ? 'Nicely done. There is room to spare.' : 'On track. Keep an eye on the last few weeks.';
    return '<div class="mn-month">' +
      '<div class="mn-sum"><label class="mn-in"><span>Money in</span><input type="number" min="0" step="any" inputmode="decimal" value="' + (inc || '') + '" placeholder="0" data-in="mnIn"></label>' +
      '<div class="mn-out"><span>Money out</span><b>' + money(out) + '</b></div>' +
      '<div class="mn-left' + (left < 0 ? ' neg' : '') + '"><span>' + (left < 0 ? 'Over by' : 'Left') + '</span><b>' + money(Math.abs(left)) + '</b></div></div>' +
      '<p class="mn-note">' + mood + '</p>' +
      (rows ? '<div class="mn-rows">' + rows + '</div>' : A.empty('Add the things money goes on each month, like rent or food.')) +
      '<div class="mn-addcat"><input id="mn-newcat" placeholder="Add a line, e.g. Gifts" data-enter="mnCatAdd" aria-label="New spending line"><input id="mn-newplan" type="number" min="0" inputmode="decimal" placeholder="Plan ' + cur() + '" data-enter="mnCatAdd" aria-label="Planned amount"><button class="btn btn-soft" data-act="mnCatAdd">' + I('plus') + 'Add</button></div>' +
      (plan ? '<p class="mn-foot">Planned ' + money(plan) + ' a month. Tap a line\'s name to rename or remove it.</p>' : '') + '</div>';
  }

  function nsCard() {
    var td = C.today(), y = td.getFullYear(), m = td.getMonth(), first = new Date(y, m, 1), dim = new Date(y, m + 1, 0).getDate(), tIso = C.todayIso();
    var cells = '', count = 0, mark = nsMark();
    for (var b = 0; b < C.dow(first); b++) cells += '<span class="mn-d blank"></span>';
    for (var d = 1; d <= dim; d++) {
      var iso = y + '-' + C.pad(m + 1) + '-' + C.pad(d), on = ns(iso), fut = iso > tIso;
      if (on) count++;
      cells += fut ? '<span class="mn-d fut"><span>' + d + '</span></span>' :
        '<button class="mn-d' + (on ? ' on' : '') + (iso === tIso ? ' today' : '') + '" data-act="mnNs" data-d="' + iso + '" aria-pressed="' + on + '" aria-label="' + d + ' ' + C.MONTHS[m] + (on ? ', no-spend day' : '') + '"><span>' + d + '</span><i>' + mark + '</i></button>';
    }
    var sk = streak(), best = bestStreak(), todayOn = ns(tIso);
    var word = theme() === 'summit' ? (sk === 1 ? 'lantern lit' : 'lanterns lit') : theme() === 'blush' ? 'in a row' : (sk === 1 ? 'day in bloom' : 'days in bloom');
    return '<div class="mn-ns">' +
      '<div class="mn-ns-top"><div class="mn-streak"><b>' + sk + '</b><span>' + (theme() === 'blush' ? (sk === 1 ? 'day' : 'days') + ' ' + word : word) + '</span></div>' +
      '<p class="mn-ns-meta">' + count + ' this month<br>best run this year: ' + best + '</p></div>' +
      '<div class="mn-cal" role="group" aria-label="No-spend days in ' + C.MONTHS[m] + '">' + ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(function (x) { return '<span class="mn-wd" aria-hidden="true">' + x + '</span>'; }).join('') + cells + '</div>' +
      '<button class="btn mn-today ' + (todayOn ? 'btn-on' : 'btn-soft') + '" data-act="mnNs" data-d="' + tIso + '" aria-pressed="' + todayOn + '">' + I('check') + (todayOn ? 'Today is a no-spend day' : 'Today was a no-spend day') + '</button>' +
      '<p class="mn-foot">Tap any past day to mark it.</p></div>';
  }

  // ---------- screen ----------
  A.screen('money', { nav: 'Money', title: 'Money', icon: 'jar', group: 'life', rank: 2, when: on('money'), render: function (P) {
    var s = M(), td = C.today(), nowMk = mkOf(td);
    if (!selMonth || selMonth.slice(0, 4) !== String(P.year)) selMonth = nowMk.slice(0, 4) === String(P.year) ? nowMk : nowMk < P.year + '-01' ? P.year + '-01' : P.year + '-12';
    var total = s.jars.reduce(function (t, j) { return t + saved(j); }, 0), goal = s.jars.reduce(function (t, j) { return t + (+j.target || 0); }, 0);
    var mLeft = inOf(s, nowMk) - outOf(s, nowMk), sk = streak();
    var hero = '<div class="mn-hero"><div class="mn-stat"><span>Saved in jars</span><b>' + money(total) + '</b><small>' + (goal ? Math.round(total / goal * 100) + '% of ' + money(goal) : 'Start a jar below') + '</small></div>' +
      '<div class="mn-stat"><span>' + C.MONTHS[td.getMonth()] + ' so far</span><b>' + (mLeft < 0 ? '-' : '') + money(Math.abs(mLeft)) + '</b><small>' + (mLeft < 0 ? 'over plan' : 'left to spend') + '</small></div>' +
      '<div class="mn-stat"><span>No-spend run</span><b>' + sk + '</b><small>' + (sk === 1 ? 'day' : 'days') + ' in a row</small></div></div>';
    var jars = '<div class="mn-shelf' + (s.jars.length ? '' : ' empty') + '">' + s.jars.map(jarTile).join('') + newJarTile(!s.jars.length) + '</div>';
    var mi = +selMonth.slice(5) - 1;
    return A.page({ title: T('Money, gently'), sub: 'Fill a jar for the things you want, keep an easy eye on each month, and enjoy the days you spend nothing.', hero: hero, cards: [
      { title: T('Savings jars'), span: 12, leaf: 'L', cls: 'mn-jars-card', aside: '<span class="mn-aside">Tap a coin to drop it in</span>', body: jars },
      { title: T(C.MONTHS[mi] + ', in and out'), span: 8, leaf: 'R', cls: 'mn-month-card', aside: '<span class="saved">Saved</span>',
        body: '<div class="mn-legend"><span><i class="mn-bin"></i>In</span><span><i class="mn-bout"></i>Out</span>' + (theme() === 'summit' ? '<span><i class="mn-kept"></i>Kept</span>' : '') + '<span class="mn-hint">Tap a month</span></div>' + chart(s, P) + monthPanel(s) },
      { title: T('No-spend days'), span: 4, leaf: 'R', cls: 'mn-ns-card', body: nsCard() }] });
  }, after: function (main) {
    var boxes = main.querySelectorAll('.mn-jarbox[data-f]');
    if (!boxes.length) return;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      boxes.forEach(function (b) { b.style.setProperty('--f', b.getAttribute('data-f')); var id = b.closest('[data-jar]').getAttribute('data-jar'); shownF[id] = +b.getAttribute('data-f'); });
    }); });
  } });

  // ---------- actions ----------
  function jarById(id) { var s = M(); for (var i = 0; i < s.jars.length; i++) if (s.jars[i].id === id) return s.jars[i]; return null; }
  function deposit(id, v) {
    var j = jarById(id); if (!j || !(v > 0)) return;
    var before = saved(j), box = document.querySelector('[data-jar="' + id + '"] .mn-jarbox'), wait = still() || !box ? 0 : 520;
    if (box && wait) { var c = document.createElement('i'); c.className = 'mn-drop'; c.textContent = cur() || '+'; box.appendChild(c); }
    setTimeout(function () {
      j.dep.push({ d: C.todayIso(), a: Math.round(v * 100) / 100 }); A.save(); A.render();
      var now = saved(j), el = document.querySelector('[data-jar="' + id + '"] .mn-jarbox');
      if (j.target && before < j.target && now >= j.target) { if (el) A.sparkle(el, true); A.toast('The ' + j.name + ' jar is full. Well done.'); }
      else { if (el) A.sparkle(el, false); A.toast(money(v) + ' into ' + j.name + (j.target ? '. ' + money(Math.max(0, j.target - now)) + ' to go.' : '.')); }
    }, wait);
  }
  A.act.mnAdd = function (el) { deposit(el.getAttribute('data-id'), +el.getAttribute('data-v')); };
  A.act.mnAddOwn = function (el) {
    var id = el.getAttribute('data-id'), inp = document.getElementById('mna-' + id), v = parseFloat(inp && inp.value);
    if (!(v > 0)) { if (inp) { inp.focus(); inp.classList.add('mn-shake'); setTimeout(function () { inp.classList.remove('mn-shake'); }, 400); } return; }
    deposit(id, v);
  };

  // new or edit jar in a pop-up
  A.act.mnJarEdit = function (el) {
    var id = el.getAttribute('data-id'), j = id ? jarById(id) : null, t = j ? j.tone : 'blue';
    armed = {};
    var hist = j && j.dep.length ? '<div class="mn-hist"><p class="mn-ml">Added so far</p><ul>' + j.dep.map(function (x, i) { return { x: x, i: i }; }).reverse().slice(0, 8).map(function (o) {
      return '<li><span>' + C.short(C.parse(o.x.d)) + '</span><b>' + (o.x.a < 0 ? '-' : '') + money(Math.abs(o.x.a)) + '</b><button class="icon-btn" data-act="mnDepDel" data-id="' + j.id + '" data-i="' + o.i + '" aria-label="Remove this amount">' + I('close') + '</button></li>';
    }).join('') + '</ul></div>' : '';
    A.modal('<div class="mn-modal"><h2 class="ct">' + (j ? 'Edit jar' : 'A new jar') + '</h2>' +
      '<label class="mn-field"><span>What are you saving for?</span><input id="mn-jname" value="' + esc(j ? j.name : '') + '" placeholder="A weekend away" data-enter="mnJarSave" data-id="' + (id || '') + '"></label>' +
      '<label class="mn-field"><span>Target (' + (cur() || 'amount') + ')</span><input id="mn-jtarget" type="number" min="0" inputmode="decimal" value="' + (j ? j.target || '' : '') + '" placeholder="500" data-enter="mnJarSave" data-id="' + (id || '') + '"></label>' +
      '<div class="mn-field"><span>Colour</span><div class="mn-tones" role="radiogroup" aria-label="Jar colour">' + C.COLORS.map(function (c) { return '<button class="mn-tone tone-' + c + (c === t ? ' on' : '') + '" role="radio" aria-checked="' + (c === t) + '" data-act="mnTone" data-v="' + c + '" aria-label="' + c + '"></button>'; }).join('') + '</div></div>' +
      (j ? '<label class="mn-field"><span>Take money out (spent it, moved it)</span><span class="mn-take"><input id="mn-jtake" type="number" min="0" inputmode="decimal" placeholder="0"><button class="btn btn-soft" data-act="mnTake" data-id="' + j.id + '">Take out</button></span></label>' : '') +
      hist +
      '<div class="mn-mbtns"><button class="btn btn-on" data-act="mnJarSave" data-id="' + (id || '') + '">' + (j ? 'Save' : 'Start this jar') + '</button>' +
      (j ? '<button class="btn btn-quiet mn-del" data-act="mnJarDel" data-id="' + j.id + '">Delete jar</button>' : '') + '</div></div>');
  };
  A.act.mnTone = function (el) { el.parentNode.querySelectorAll('.mn-tone').forEach(function (b) { var o = b === el; b.classList.toggle('on', o); b.setAttribute('aria-checked', o); }); };
  A.act.mnJarSave = function (el) {
    var s = M(), id = el.getAttribute('data-id'), name = document.getElementById('mn-jname').value.trim(), target = parseFloat(document.getElementById('mn-jtarget').value) || 0;
    var tn = document.querySelector('.mn-tone.on'), tone = tn ? tn.getAttribute('data-v') : 'blue';
    if (!name) { document.getElementById('mn-jname').focus(); return; }
    var j = id ? jarById(id) : null;
    if (j) { j.name = name; j.target = target; j.tone = tone; }
    else { j = { id: uid('j'), name: name, target: target, tone: tone, dep: [] }; s.jars.push(j); shownF[j.id] = 0; }
    A.save(); A.act.closeModal(); A.toast(id ? 'Jar updated' : 'New jar on the shelf');
  };
  A.act.mnJarDel = function (el) {
    var id = el.getAttribute('data-id');
    if (!armed[id]) { armed[id] = 1; el.textContent = 'Tap again to delete it'; el.classList.add('armed'); return; }
    var s = M(); s.jars = s.jars.filter(function (j) { return j.id !== id; }); A.save(); A.act.closeModal(); A.toast('Jar removed');
  };
  A.act.mnDepDel = function (el) {
    var j = jarById(el.getAttribute('data-id')); if (!j) return;
    j.dep.splice(+el.getAttribute('data-i'), 1); A.save(); A.act.mnJarEdit(el);
  };
  A.act.mnTake = function (el) {
    var j = jarById(el.getAttribute('data-id')), v = parseFloat(document.getElementById('mn-jtake').value);
    if (!j || !(v > 0)) return;
    j.dep.push({ d: C.todayIso(), a: -Math.min(v, saved(j)) }); A.save(); A.act.mnJarEdit(el); A.toast(money(v) + ' taken out');
  };

  // month
  A.act.mnMonth = function (el) { selMonth = el.getAttribute('data-mk'); A.render(); };
  function flash() { var n = document.querySelector('.mn-month-card .saved'); if (n) { n.classList.add('show'); setTimeout(function () { n.classList.remove('show'); }, 1600); } }
  A.act.mnIn = function (el) { var s = M(), r = monthRec(s, selMonth, true); r.in = el.value === '' ? null : +el.value; if (selMonth === mkOf(C.today()) && el.value !== '') s.income = +el.value; A.save(); A.render(); flash(); };
  A.act.mnOut = function (el) { var s = M(), r = monthRec(s, selMonth, true); r.out = r.out || {}; r.out[el.getAttribute('data-id')] = +el.value || 0; A.save(); A.render(); flash(); };
  A.act.mnCatAdd = function () {
    var n = document.getElementById('mn-newcat'), p = document.getElementById('mn-newplan'), label = n.value.trim();
    if (!label) { n.focus(); return; }
    M().cats.push({ id: uid('c'), label: label, plan: parseFloat(p.value) || 0 }); A.save(); A.render();
    var again = document.getElementById('mn-newcat'); if (again) again.focus();
  };
  A.act.mnCatEdit = function (el) {
    var s = M(), id = el.getAttribute('data-id'), c = s.cats.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    armed = {};
    A.modal('<div class="mn-modal"><h2 class="ct">Edit this line</h2>' +
      '<label class="mn-field"><span>Name</span><input id="mn-cname" value="' + esc(c.label) + '" data-enter="mnCatSave" data-id="' + id + '"></label>' +
      '<label class="mn-field"><span>Plan for a month (' + (cur() || 'amount') + ')</span><input id="mn-cplan" type="number" min="0" inputmode="decimal" value="' + (c.plan || '') + '" data-enter="mnCatSave" data-id="' + id + '"></label>' +
      '<div class="mn-mbtns"><button class="btn btn-on" data-act="mnCatSave" data-id="' + id + '">Save</button><button class="btn btn-quiet mn-del" data-act="mnCatDel" data-id="' + id + '">Remove line</button></div></div>');
  };
  A.act.mnCatSave = function (el) {
    var s = M(), id = el.getAttribute('data-id'), c = s.cats.filter(function (x) { return x.id === id; })[0], n = document.getElementById('mn-cname').value.trim();
    if (c && n) { c.label = n; c.plan = parseFloat(document.getElementById('mn-cplan').value) || 0; A.save(); }
    A.act.closeModal();
  };
  A.act.mnCatDel = function (el) {
    var id = el.getAttribute('data-id');
    if (!armed[id]) { armed[id] = 1; el.textContent = 'Tap again to remove it'; el.classList.add('armed'); return; }
    var s = M(); s.cats = s.cats.filter(function (x) { return x.id !== id; }); A.save(); A.act.closeModal();
  };

  // no-spend
  A.act.mnNs = function (el) {
    var iso = el.getAttribute('data-d'), d = A.day(iso, true); d.nospend = d.nospend ? 0 : 1; A.save(); A.render();
    if (!d.nospend) return;
    var sk = streak(), cell = document.querySelector('.mn-d[data-d="' + iso + '"]');
    if (cell) { cell.classList.add('pop'); A.sparkle(cell, sk >= 3); }
    A.toast(iso === C.todayIso() ? (sk > 1 ? sk + ' no-spend days in a row. Nice and steady.' : 'A no-spend day. Nicely done.') : 'Marked as a no-spend day');
  };

  // Maya's demo: a few months of money in and out, so the chart has a story
  A.seedDemoFor('money', function (P, S, t) {
    if (!P.mod.money) return;
    var s = M(), y = P.year;
    for (var m = 1; m <= 12; m++) {
      var mk = y + '-' + C.pad(m); if (mk > mkOf(t)) break;
      var rec = s.months[mk] = s.months[mk] || { out: {} }, cur = mk === mkOf(t), part = cur ? Math.min(1, t.getDate() / 31 + .25) : 1;
      if (m === 4) rec.in = s.income + 180;
      s.cats.forEach(function (c, i) {
        if (rec.out[c.id] != null) return;
        var r = C.hash('mo' + m + i), fixed = /rent|bill|saving/i.test(c.label);
        var v = fixed ? c.plan : Math.round(c.plan * (.72 + r * .5));
        if (m === 3 && /fun/i.test(c.label)) v = Math.round(c.plan * 1.35);
        if (cur && !/rent/i.test(c.label)) v = Math.round(v * part * .8);
        rec.out[c.id] = v;
      });
    }
  });
})();
