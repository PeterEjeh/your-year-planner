/* First-run planner setup and optional, section-specific feature guides. */
(function () {
  var A = App, esc = C.esc;
  var guideKey = 'yyp.guides';
  var guides = {
    today: ['Your daily workspace', 'Move between days to catch up. Your habits, priorities and journal entries save as you go.'],
    goals: ['Plan your milestones', 'Open a goal to explore its quarterly milestones and mark progress.'],
    habits: ['Follow your habits', 'Use the calendar to see your streaks and review earlier days.'],
    journal: ['Your journal', 'Choose a date to read or write an entry. Your writing saves automatically.'],
    health: ['Health tracking', 'Enter your daily health information here. Available device integrations appear in Settings.'],
    settings: ['Make it yours', 'Change your theme, manage your planner and download a backup here.']
  };
  function seen() {
    try { return JSON.parse(localStorage.getItem(guideKey) || '{}'); } catch (_) { return {}; }
  }
  function saveSeen(value) { try { localStorage.setItem(guideKey, JSON.stringify(value)); } catch (_) {} }
  function addGuide() {
    var id = A.current(), g = guides[id], main = document.getElementById('main');
    if (!g || !main || seen()[id]) return;
    var el = document.createElement('aside');
    el.className = 'feature-guide';
    el.innerHTML = '<div><strong>' + esc(g[0]) + '</strong><p>' + esc(g[1]) + '</p></div>' +
      '<button class="btn btn-quiet" data-act="guideDismiss" data-guide="' + id + '">Got it</button>';
    main.querySelector('.view').prepend(el);
  }
  var render = A.render;
  A.render = function () { render.apply(A, arguments); addGuide(); };
  A.act.guideDismiss = function (el) {
    var s = seen(); s[el.getAttribute('data-guide')] = true; saveSeen(s);
    var guide = el.closest('.feature-guide'); if (guide) guide.remove();
  };
  A.replayGuides = function () { saveSeen({}); A.render(); A.toast('Feature guides are ready to replay.'); };

  function storageOptions(mode) {
    var available = !!(window.PlannerSync && PlannerSync.getConfig());
    return '<fieldset class="storage-options"><legend>Storage preference</legend>' +
      '<label><input type="radio" name="storage-mode" value="local"' + (mode === 'local' ? ' checked' : '') + '> <span><b>On this device</b><small>Stop planner sync and keep the local copy. Existing cloud copies remain.</small></span></label>' +
      '<label><input type="radio" name="storage-mode" value="cloud"' + (mode === 'cloud' ? ' checked' : '') + (available ? '' : ' disabled') + '> <span><b>Cloud sync</b><small>' +
      (available ? 'Sign in to sync your full planner, including journal and health entries.' : 'Cloud sync is unavailable in this build.') + '</small></span></label></fieldset>';
  }
  function selectedMode(fallback) {
    var selected = document.querySelector('input[name="storage-mode"]:checked');
    return selected ? selected.value : fallback;
  }
  A.act.storageOpen = function () {
    A.modal('<h2 class="ct">Storage preferences</h2><p class="muted">Choose where your planner is stored.</p>' +
      storageOptions(PlannerSync.getMode()) + '<div class="btn-row"><button class="btn btn-quiet" data-act="closeModal">Cancel</button>' +
      '<button class="btn btn-on" data-act="storageSave">Save preference</button></div>');
  };
  A.act.storageSave = function () {
    var mode = selectedMode(PlannerSync.getMode());
    if (!PlannerSync.setMode(mode)) { A.toast('Cloud sync is unavailable in this build.'); return; }
    A.act.closeModal(); A.toast(mode === 'local' ? 'On-device storage selected.' : 'Cloud selected. Sign in from Settings to sync.');
  };

  var draft, step;
  function setup() {
    var p = C.store.state.profile || {};
    draft = {
      name: p.name || '',
      goals: (p.goals || []).map(function (g) { return g.title; }).join('\n'),
      habits: (p.habits || []).map(function (h) { return typeof h === 'string' ? h : h.name; }).join('\n'),
      mode: window.PlannerSync ? PlannerSync.getMode() : 'local'
    };
    step = 0; showStep();
  }
  function capture() {
    if (step === 4) draft.mode = selectedMode(draft.mode);
    var field = document.getElementById('profile-field');
    if (field && step > 0 && step < 4) draft[['', 'name', 'goals', 'habits'][step]] = field.value;
  }
  function showStep() {
    var titles = ['Welcome to Your Year Planner', 'What should we call you?', 'What are your goals?', 'Which habits matter to you?', 'Where should your planner live?', 'Your planner is ready'];
    var descriptions = [
      'Set up a personal space for your goals, daily habits and reflections. You can skip any step and return to Settings later.',
      'Your name appears in your daily greeting.',
      'Add one goal per line. You can refine milestones later.',
      'Add one habit per line, such as walking or reading.',
      'Choose on-device storage or optional cloud sync.',
      'You can change your details in Settings at any time.'
    ];
    var field = '';
    if (step === 1) field = '<label>Your name<input id="profile-field" type="text" maxlength="60" value="' + esc(draft.name) + '" data-autofocus></label>';
    if (step === 2 || step === 3) {
      var key = step === 2 ? 'goals' : 'habits';
      field = '<label>' + (step === 2 ? 'Goals' : 'Habits') + '<textarea id="profile-field" rows="4" data-autofocus>' + esc(draft[key]) + '</textarea></label>';
    }
    if (step === 4) field = storageOptions(draft.mode);
    if (step === 5) {
      var count = function (text) { return text.split('\n').filter(function (s) { return s.trim(); }).length; };
      field = '<div class="wizard-summary"><p><b>Name</b> ' + esc(draft.name.trim() || 'friend') + '</p>' +
        '<p><b>Goals</b> ' + count(draft.goals) + '</p><p><b>Habits</b> ' + count(draft.habits) + '</p>' +
        '<p><b>Storage</b> ' + (draft.mode === 'cloud' ? 'Cloud sync' : 'On this device') + '</p></div>';
    }
    A.modal('<div class="profile-wizard">' + (step === 0 ? '<img class="welcome-mark" src="app/brand-mark.svg" alt="" width="56" height="56">' : '') + '<p class="wizard-progress">' + (step === 0 ? 'Getting started' : step === 5 ? 'Review' : 'Step ' + step + ' of 4') + '</p>' +
      '<h2 class="ct">' + titles[step] + '</h2><p class="muted">' + descriptions[step] + '</p>' +
      (field ? '<div class="profile-fields">' + field + '</div>' : '') +
      (step === 2 && !C.store.state.profile && A.openPlannerAssistant ? '<p><button class="btn btn-soft" data-act="profileGuided">Build a guided plan</button></p>' : '') +
      '<div class="btn-row wizard-actions">' +
      (step > 0 ? '<button class="btn btn-quiet" data-act="profileBack">Back</button>' : '') +
      (step === 0 ? '<button class="btn btn-quiet" data-act="profileSkipAll">Skip setup</button>' : step < 5 ? '<button class="btn btn-quiet" data-act="profileSkip">Skip step</button>' : '') +
      '<button class="btn btn-on" data-act="' + (step === 5 ? 'profileSave' : 'profileNext') + '">' + (step === 0 ? 'Get started' : step === 5 ? 'Open planner' : 'Next') + '</button></div></div>');
  }
  A.act.profileNext = function () {
    capture();
    step = Math.min(5, step + 1); showStep();
  };
  A.act.profileSkip = function () { step = Math.min(5, step + 1); showStep(); };
  A.act.profileBack = function () { capture(); step = Math.max(0, step - 1); showStep(); };
  A.act.profileSkipAll = function () { step = 5; showStep(); };
  A.act.profileEdit = setup;
  A.act.profileGuided = function () {
    capture();
    function lines(s) { return Array.from(new Set(s.split('\n').map(function (x) { return x.trim(); }).filter(Boolean))); }
    A.openPlannerAssistant({
      title: lines(draft.goals)[0] || '',
      onCancel: showStep,
      beforeApply: function (plan) {
        C.store.state.profile = {
          localProfile: true, name: draft.name.trim() || 'friend', theme: A.P.theme,
          goals: lines(draft.goals).filter(function (x) { return !plan.includeGoal || x !== lines(draft.goals)[0]; }).map(function (title) {
            return { id: GFX.uid('g'), title: title };
          }),
          habits: lines(draft.habits).map(function (name) { return { id: GFX.uid('h'), name: name }; })
        };
        if (window.PlannerSync && draft.mode !== PlannerSync.getMode()) PlannerSync.setMode(draft.mode);
      },
      afterApply: function () { location.reload(); }
    });
  };
  A.act.profileSave = function () {
    var name = draft.name.trim() || 'friend';
    function lines(value) { return Array.from(new Set(value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean))); }
    var state = C.store.state, p = state.profile || { localProfile: true, theme: A.P.theme };
    var oldGoals = p.goals || [], oldHabits = p.habits || [];
    p.name = name;
    p.goals = lines(draft.goals).map(function (title) {
      return oldGoals.find(function (g) { return g.title === title; }) || { id: 'g-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9), title: title };
    });
    p.habits = lines(draft.habits).map(function (name) {
      return oldHabits.find(function (h) { return (typeof h === 'string' ? h : h.name) === name; }) ||
        { id: 'h-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9), name: name };
    });
    state.profile = p; A.save();
    if (window.PlannerSync && draft.mode !== PlannerSync.getMode()) PlannerSync.setMode(draft.mode);
    location.reload();
  };
  var settings = A.screens.settings, settingsRender = settings.render;
  settings.render = function () {
    var html = settingsRender.apply(this, arguments);
    return '<div class="profile-action"><button class="btn btn-soft" data-act="paOpen">Create a guided plan</button>' +
      (window.PLANNER && window.PLANNER.localProfile ? '<button class="btn btn-soft" data-act="profileEdit">Edit personal planner</button>' : '') + '</div>' + html;
  };
  var start = A.start;
  A.start = function () {
    start.apply(A, arguments);
    if (window.PlannerSync) PlannerSync.onStatus(function () { if (A.current() === 'settings') A.render(); });
    if (window.PLANNER && window.PLANNER.localProfile && !C.store.state.profile) setTimeout(setup, 100);
  };
})();
