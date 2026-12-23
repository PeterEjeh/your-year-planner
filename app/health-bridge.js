/* Android Health Connect bridge (for Samsung Health data when running inside the Capacitor Android app).
   On desktop/browser, gracefully reports unavailable so manual entry continues working smoothly. */
(function () {
  var LAST_KEY = 'yyp.healthSync';
  var lastMessage = '';
  var pending = null;

  function plugin() {
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.HealthConnect;
  }

  function isAvailable() {
    return !!plugin();
  }

  function lastSync() {
    try { return JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); } catch (e) { return null; }
  }

  function friendlyMessage(error) {
    var text = String(error && error.message || error || '');
    if (/android app/i.test(text)) return text;
    if (/permission|securityexception|not granted|access denied/i.test(text)) {
      return 'Health Connect access has not been granted. If Your Year Planner is missing from Health Connect’s app permissions, this version of the app cannot finish setup. You can enter health data manually for now.';
    }
    if (/not installed|unavailable|not available/i.test(text)) {
      return 'Health Connect is unavailable on this device. Check that Health Connect is installed and available, then try again.';
    }
    return 'Health sync could not finish. Your existing entries are still available. Try again later or enter health data manually.';
  }

  function runSync(daysBack) {
    var hc = plugin();
    if (!hc) return Promise.reject(new Error('Samsung Health sync is available in the Android app (via Health Connect).'));
    return hc.checkHealthAccess().then(function (access) {
      if (!access || !access.granted) throw new Error('Health Connect permission not granted');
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

  function syncDays(daysBack) {
    if (pending) return pending;
    lastMessage = '';
    pending = runSync(daysBack).catch(function (error) {
      lastMessage = friendlyMessage(error);
      throw new Error(lastMessage);
    }).finally(function () { pending = null; });
    return pending;
  }

  window.HealthBridge = {
    isAvailable: isAvailable,
    lastSync: lastSync,
    lastMessage: function () { return lastMessage; },
    syncDays: syncDays
  };
})();
