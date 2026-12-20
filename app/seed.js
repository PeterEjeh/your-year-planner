/* Demo only: fills Maya's past days with believable ticks so the demo looks lived-in.
   Nothing here runs for your own planner (my-planner.js). */
(function () {
  var J = ['Walked the long way to work. The light on the river was ridiculous.', 'Hard day. Made soup, called my sister, felt better.', 'Ran further than I meant to. Legs like jelly, very happy.',
    'Read in the bath until the water went cold.', 'Said no to a meeting that could have been an email. Small win.', 'Quiet Sunday. Cleaned the fridge, of all things, and loved it.',
    'Tried a new bread recipe. Too dense, still ate half of it.', 'Felt tired and let myself rest. That counts.'];
  var G = [['Warm socks', 'A long call with Mum', 'The first coffee'], ['Sunlight at lunch', 'A kind email', 'Soup'], ['My legs after the run', 'Clean sheets', 'Laughing at dinner'],
    ['A new book', 'Rain on the window', 'An early night'], ['Fresh bread', 'My neighbour\'s dog', 'Finishing the report']];
  var W = ['Run', 'Yoga', 'Walk', 'Strength', 'Swim'];

  App.seedDemo = function (P, S) {
    var t = C.today(), tIso = C.iso(t), lo = C.iso(C.addDays(t, -330));
    C.seed = function (iso) {
      if (iso > tIso || iso < lo) return null;
      var r = function (k) { return C.hash(iso + ':' + k); }, d = { h: {} }, isToday = iso === tIso;
      var dow = C.dow(C.parse(iso)), age = C.diffDays(C.parse(iso), t);
      P.habits.forEach(function (h, i) {
        var p = h.per === 'week' ? (h.times / 7) + .08 : .58 + C.hash(h.id) * .3 - (age > 200 ? .15 : 0);
        if (isToday) p = i % 2 === 0 ? 1 : 0;
        if (r(h.id) < p) d.h[h.id] = 1;
      });
      var mr = r('mood');
      d.mood = isToday ? 4 : mr < .05 ? 1 : mr < .16 ? 2 : mr < .42 ? 3 : mr < .82 ? 4 : 5;
      if (r('nomood') < .12 && !isToday) d.mood = 0;
      d.water = isToday ? 5 : 4 + Math.floor(r('w') * 5);
      if (!isToday && r('j') < .3) d.j = J[Math.floor(r('jj') * J.length)];
      if (r('g') < .55 || isToday) d.grat = G[Math.floor(r('gg') * G.length)].slice();
      d.sleep = +(6 + r('s') * 2.6).toFixed(1);
      d.steps = Math.round(4000 + r('st') * 8000);
      if (r('ns') < .32) d.nospend = 1;
      if (!isToday && r('star') < .03) d.star = 1;
      if (!isToday && (dow === 1 || dow === 3 || dow === 5) && r('wo') < .8) d.wo = [{ k: W[Math.floor(r('wk') * W.length)], m: 20 + Math.floor(r('wm') * 5) * 10 }];
      if (isToday) d.top3 = [{ t: 'Send the Q1 plan to the team', d: 1 }, { t: 'Book the physio', d: 0 }, { t: 'Call grandma', d: 0 }];
      Object.keys(App.demoDaySeeders || {}).forEach(function (k) { App.demoDaySeeders[k](iso, d, r, isToday); });
      return d;
    };
    // sections' own demo data (A.seedDemoFor in app/kit.js), once each per browser, after the base demo data
    function sections() {
      var ks = Object.keys(App.demoSeeders || {});
      if (!ks.length) return;
      var once = S.obj('seededSections');
      ks.forEach(function (k) { if (!once[k]) { once[k] = 1; App.demoSeeders[k](P, S, t); } });
      S.save();
    }
    if (S.state.seeded) { sections(); return; }
    S.state.seeded = 1;
    // milestones: everything in past quarters, the first one in the current quarter
    var y = P.year, ms = S.obj('ms');
    if (t.getFullYear() === y) {
      var cq = Math.floor(t.getMonth() / 3);
      P.goals.forEach(function (g) {
        ['Q1', 'Q2', 'Q3', 'Q4'].forEach(function (q, qi) { g.quarters[q].forEach(function (m, i) { if (qi < cq || (qi === cq && i === 0)) ms[g.id + ':' + q + ':' + i] = 1; }); });
        if (g.target) S.obj('counts')[g.id] = Math.round(g.target.value * (t.getMonth() + 1) / 12);
      });
    }
    var frac = t.getFullYear() === y ? (t.getMonth() + 1) / 12 : t.getFullYear() > y ? 1 : 0;
    // things list, packing, learning, money
    var things = S.obj('things'), m = P.mod;
    if (m.things) (m.things.items || []).forEach(function (x, i) { if (C.hash('th' + i) < frac * .9) things[i] = 1; });
    if (m.learning) (m.learning.skills || []).forEach(function (s, i) { S.obj('learn')[i] = Math.round(s.total * frac * (.5 + C.hash('l' + i) * .5)); });
    if (m.money) {
      var jars = S.obj('jars');
      (m.money.jars || []).forEach(function (j, i) {
        var list = jars[i] = [], months = Math.max(1, Math.round(frac * 12));
        for (var k = 0; k < months; k++) list.push({ d: y + '-' + C.pad(k + 1) + '-01', a: Math.round(j.target / 14 * (1 + C.hash('j' + i + k) * .5)) });
      });
    }
    if (m.travel) {
      var trips = S.obj('trips');
      trips[0] = { pack: { 0: 1, 2: 1, 3: 1 } };
    }
    if (m.life_wheel) {
      var wh = S.obj('wheel'), sc = {}; P.areas.forEach(function (a, i) { sc[a.id] = Math.min(10, a.score + 1 + Math.floor(C.hash('w' + i) * 3)); });
      if (frac >= .25) wh.Q1 = sc;
    }
    if (m.monthly) {
      var mo = S.obj('months'), hl = ['Snow on the first run of the year', 'Ran 3K without stopping', 'Mum\'s birthday picnic', 'Booked Lisbon!', 'Anniversary dinner by the river', 'Lisbon. All of it.', 'Swam in the sea at 7am', 'Tomatoes on the balcony', 'First 8K', 'Race day, 58 minutes', 'Pottery class with friends', 'Home for the holidays'];
      for (var k = 0; k < Math.round(frac * 12) - 1; k++) mo[k + 1] = { highlight: hl[k], art: ['mountains', 'path', 'garden', 'flight', 'city', 'sea', 'sea', 'garden', 'run', 'run', 'cafe', 'home'][k] };
    }
    if (m.home) S.obj('projects')[1] = 1;
    S.save();
    sections();
  };
})();
