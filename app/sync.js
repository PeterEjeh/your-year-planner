/* Optional Firestore sync and Android widget snapshots. Configuration is shared by the app. */
(function () {
  var MODE_KEY = 'yyp.storageMode';
  var STATUS_CB = [];
  var db = null, auth = null, user = null, unsub = null, pushTimer = null, applyingRemote = false;
  var status = { state: 'local', label: 'Local only (sync not set up)', lastSync: null, email: null, error: null };

  function emit(next) {
    for (var k in next) status[k] = next[k];
    STATUS_CB.forEach(function (fn) { try { fn(status); } catch (e) {} });
  }

  function getConfig() {
    var cfg = window.FIREBASE_CONFIG;
    return cfg && cfg.projectId && cfg.apiKey ? cfg : null;
  }

  function getMode() {
    try { return localStorage.getItem(MODE_KEY) === 'cloud' ? 'cloud' : 'local'; } catch (_) { return 'local'; }
  }

  function setMode(mode) {
    var next = mode === 'cloud' ? 'cloud' : 'local';
    if (next === 'cloud' && !getConfig()) return false;
    if (next === getMode()) return true;
    localStorage.setItem(MODE_KEY, next);
    if (next === 'local') {
      clearTimeout(pushTimer);
      disconnect();
      if (auth) auth.signOut().catch(function () {});
      emit({ state: 'local', label: 'On this device', email: null, error: null });
    } else {
      emit({ state: 'signed-out', label: 'Cloud selected', email: null, error: null });
      ensureFirebase();
    }
    return true;
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if (document.querySelector('script[src="' + src + '"]')) { resolve(); return; }
      var s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('Could not load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function ensureFirebase() {
    if (getMode() !== 'cloud') return Promise.resolve(false);
    var cfg = getConfig();
    if (!cfg) return Promise.resolve(false);
    if (db && auth) return Promise.resolve(true);
    var base = 'https://www.gstatic.com/firebasejs/10.14.1/';
    return loadScript(base + 'firebase-app-compat.js')
      .then(function () { return loadScript(base + 'firebase-auth-compat.js'); })
      .then(function () { return loadScript(base + 'firebase-firestore-compat.js'); })
      .then(function () {
        if (getMode() !== 'cloud') return false;
        if (!window.firebase.apps.length) window.firebase.initializeApp(cfg);
        auth = window.firebase.auth();
        db = window.firebase.firestore();
        // Enable built-in offline persistence on Web & WebView
        db.enablePersistence({ synchronizeTabs: true }).catch(function () {});
        auth.onAuthStateChanged(function (u) {
          if (getMode() !== 'cloud') return;
          user = u || null;
          if (user) {
            emit({ state: 'syncing', label: 'Connecting…', email: user.email || user.displayName || 'Signed in', error: null });
            subscribe();
          } else {
            if (unsub) { unsub(); unsub = null; }
            emit({ state: 'signed-out', label: 'Sign in to sync across devices', email: null, error: null });
          }
        });
        return true;
      }).catch(function (err) {
        emit({ state: 'offline', label: 'Offline — saved locally', error: err.message });
        return false;
      });
  }

  function docRef() {
    return getMode() === 'cloud' && db && user ? db.collection('users').doc(user.uid).collection('planner').doc('state') : null;
  }

  // Merge remote state into local state without losing concurrent edits on different days
  function mergeState(local, remote) {
    if (!remote || typeof remote !== 'object') return local;
    var out = JSON.parse(JSON.stringify(local || { v: 1, days: {} }));
    out.days = out.days || {};
    var rDays = remote.days || {};
    Object.keys(rDays).forEach(function (iso) {
      var lDay = out.days[iso] || {};
      var rDay = rDays[iso] || {};
      var lt = +lDay._ts || 0;
      var rt = +rDay._ts || 0;
      if (rt >= lt) {
        out.days[iso] = Object.assign({}, lDay, rDay);
      } else {
        out.days[iso] = Object.assign({}, rDay, lDay);
      }
    });
    // Merge top-level sections/settings by timestamp
    Object.keys(remote).forEach(function (k) {
      if (k === 'days' || k === '_ts') return;
      if (!(k in out) || (+remote._ts || 0) >= (+out._ts || 0)) out[k] = remote[k];
    });
    out._ts = Math.max(+out._ts || 0, +remote._ts || 0);
    return out;
  }

  function subscribe() {
    var ref = docRef();
    if (!ref) return;
    if (unsub) unsub();
    unsub = ref.onSnapshot(function (snap) {
      if (!snap.exists) {
        // First time signing in on a new account: push local state up
        pushNow();
        return;
      }
      var data = snap.data();
      if (!data || !data.payload) return;
      try {
        var remote = JSON.parse(data.payload);
        var local = C.store.state;
        if ((+remote._ts || 0) > (+local._ts || 0)) {
          applyingRemote = true;
          var merged = mergeState(local, remote);
          C.store.importJSON(JSON.stringify(merged));
          applyingRemote = false;
          if (window.App && App.render) App.render();
          pushWidgetSnapshot();
        }
        emit({ state: 'synced', label: 'Synced', lastSync: new Date().toISOString(), error: null });
      } catch (e) {
        applyingRemote = false;
        emit({ state: 'error', label: 'Sync merge warning', error: e.message });
      }
    }, function (err) {
      emit({ state: 'offline', label: navigator.onLine ? 'Sync paused' : 'Offline — saved locally', error: err.message });
    });
  }

  function pushNow() {
    var ref = docRef();
    if (!ref || applyingRemote) return Promise.resolve(false);
    var st = C.store.state;
    st._ts = Date.now();
    var today = C.todayIso();
    if (st.days && st.days[today]) st.days[today]._ts = st._ts;
    C.store.save();
    emit({ state: 'syncing', label: 'Syncing…', error: null });
    return ref.set({
      payload: JSON.stringify(st),
      updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(),
      year: (window.App && App.P && App.P.year) || new Date().getFullYear()
    }, { merge: true }).then(function () {
      emit({ state: 'synced', label: 'Synced', lastSync: new Date().toISOString(), error: null });
      return true;
    }).catch(function (err) {
      emit({ state: 'offline', label: 'Offline — queued locally', error: err.message });
      return false;
    });
  }

  function schedulePush() {
    if (applyingRemote || !user) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushNow, 1200);
  }

  function signIn() {
    return ensureFirebase().then(function (ok) {
      if (!ok || !auth) throw new Error('Cloud sync is not available.');
      var provider = new window.firebase.auth.GoogleAuthProvider();
      return auth.signInWithPopup(provider).catch(function () {
        return auth.signInWithRedirect(provider);
      });
    });
  }

  function signOut() {
    if (!auth) return Promise.resolve();
    return auth.signOut();
  }

  function disconnect() {
    if (unsub) { unsub(); unsub = null; }
    user = null;
  }

  // Push compact snapshot to native Samsung/Android Jetpack Glance widgets when running inside Capacitor
  function pushWidgetSnapshot() {
    if (!window.App || !App.P) return;
    try {
      var P = App.P, iso = C.todayIso(), d = C.store.day(iso) || {};
      var hDone = (P.habits || []).filter(function (h) { return d.h && d.h[h.id]; }).length;
      var hTotal = (P.habits || []).length;
      var waterGoal = (P.mod && P.mod.water && P.mod.water.glasses) || 8;
      var hp = C.store.obj('hlth_prefs') || {};
      var stepsGoal = +hp.steps || (P.mod.health && +P.mod.health.steps_goal) || 8000;
      var sleepGoal = +hp.sleep || (P.mod.health && +P.mod.health.sleep_goal) || 8;
      var prompts = P.journal_prompts || ['What made today feel like yours?'];
      var pIdx = Math.abs(C.diffDays(C.parse(P.year + '-01-01'), C.today())) % prompts.length;
      var top3 = (d.top3 || []).map(function (it) { return { text: (it && it.t) || '', done: !!(it && it.d) }; });
      var snap = {
        theme: P.theme || 'meadow',
        name: P.name || 'friend',
        date: iso,
        greeting: C.greeting(),
        habitsDone: hDone,
        habitsTotal: hTotal,
        water: +d.water || 0,
        waterGoal: waterGoal,
        steps: +d.steps || 0,
        stepsGoal: stepsGoal,
        sleep: +d.sleep || 0,
        sleepGoal: sleepGoal,
        mood: +d.mood || 0,
        journalWords: d.j ? String(d.j).trim().split(/\s+/).filter(Boolean).length : 0,
        journalPrompt: prompts[pIdx],
        top3: top3,
        updatedAt: Date.now()
      };
      localStorage.setItem('yyp.widgetSnapshot', JSON.stringify(snap));
      if (window.AndroidBridge && typeof window.AndroidBridge.updateWidgets === 'function') {
        window.AndroidBridge.updateWidgets(JSON.stringify(snap));
      } else if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.WidgetBridge) {
        window.Capacitor.Plugins.WidgetBridge.update(snap);
      }
    } catch (e) {}
  }

  window.PlannerSync = {
    getConfig: getConfig,
    getMode: getMode,
    setMode: setMode,
    init: function () {
      if (getMode() === 'cloud' && getConfig()) ensureFirebase();
      else emit({ state: 'local', label: 'On this device', email: null, error: null });
      pushWidgetSnapshot();
    },
    signIn: signIn,
    signOut: signOut,
    syncNow: pushNow,
    schedulePush: schedulePush,
    pushWidgetSnapshot: pushWidgetSnapshot,
    getStatus: function () { return Object.assign({}, status); },
    onStatus: function (fn) { STATUS_CB.push(fn); fn(status); }
  };
})();
