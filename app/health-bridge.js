/* Android Health Connect bridge (for Samsung Health data when running inside the Capacitor Android app).
   On desktop/browser, gracefully reports unavailable so manual entry continues working smoothly. */
(function () {
  var LAST_KEY = 'yyp.healthSync';

  function plugin() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.HealthConnect;
  }

  function isAvailable() {
    return !!plugin();
  }

  function lastSync() {
    try { return JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); } catch (e) { return null; }
  }

  function syncDays(daysBack) {
    var hc = plugin();
    if (!hc) return Promise.reject(new Error('Samsung Health sync is available in the Android app (via Health Connect).'));
    return hc.requestPermissions().then(function () {
      return hc.readSummary({ days: daysBack || 14 });
    }).then(function (res) {
      var list = (res && res.days) || [];
      var updated = 0;
      list.forEach(function (entry) {
        if (!entry || !entry.date) return;
        var d = C.store.day(entry.date, true);
        if (typeof entry.steps === 'number' && entry.steps >= 0) d.steps = Math.round(entry.steps);
        if (typeof entry.sleepHours === 'number' && entry.sleepHours > 0) d.sleep = Math.round(entry.sleepHours * 2) / 2;
        if (Array.isArray(entry.workouts) && entry.workouts.length) {
          d.wo = entry.workouts.map(function (w) { return { k: w.type || 'Workout', m: Math.round(+w.minutes || 0), src: 'hc' }; });
        }
        d._ts = Date.now();
        updated++;
      });
      var meta = { at: new Date().toISOString(), days: updated };
      localStorage.setItem(LAST_KEY, JSON.stringify(meta));
      if (window.App && App.save) App.save();
      if (window.App && App.render) App.render();
      return meta;
    });
  }

  window.HealthBridge = {
    isAvailable: isAvailable,
    lastSync: lastSync,
    syncDays: syncDays
  };
})();
