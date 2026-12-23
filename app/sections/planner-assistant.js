/* Guided, local planning. Suggestions are only saved after review. */
(function () {
  var A = App, E = PlannerEngine, esc = C.esc, draft, plan, step, hooks, active;
  function opt(value, label, selected) {
    return '<option value="' + esc(value) + '"' + (value === selected ? ' selected' : '') + '>' + esc(label) + '</option>';
  }
  function field(label, html) { return '<label class="pa-field"><span>' + label + '</span>' + html + '</label>'; }
  function input(name, value, extra) { return '<input name="' + name + '" value="' + esc(value == null ? '' : value) + '" ' + (extra || '') + '>'; }
  function select(name, options) { return '<select name="' + name + '">' + options + '</select>'; }
  function choices(name, list, selected) {
    return select(name, list.map(function (x) { return opt(x[0], x[1], selected); }).join(''));
  }
  function styleFields() {
    if (draft.style === 'routine') return '';
    var out = '';
    if (draft.style === 'travel') {
      out += field('Destination', input('subject', draft.subject, 'maxlength="80" placeholder="For example, Japan"'));
      out += field('Trip budget (optional)', input('amount', draft.amount, 'type="number" min="0" step="any"'));
    } else if (draft.style === 'savings') {
      out += field('What are you saving for?', input('subject', draft.subject, 'maxlength="80" placeholder="For example, a car"'));
      out += field('Target amount (optional)', input('amount', draft.amount, 'type="number" min="0" step="any"'));
      out += field('Already saved', input('saved', draft.saved, 'type="number" min="0" step="any" placeholder="0"'));
    } else {
      out += field('What would a successful outcome look like?', input('outcome', draft.outcome, 'maxlength="120" placeholder="For example, feel confident presenting"'));
      out += field('What is one small thing you could try?', input('subject', draft.subject, 'maxlength="80" placeholder="For example, practice a short presentation"'));
    }
    if (draft.style === 'travel' || draft.style === 'savings') {
      out += field('Currency or unit (optional)', input('currency', draft.currency, 'maxlength="12" placeholder="For example, GBP"'));
    }
    return out;
  }
  function actions(back, next) {
    return '<div class="btn-row pa-actions">' +
      (back ? '<button class="btn btn-quiet" data-act="paBack">Back</button>' : '') +
      '<button class="btn btn-quiet" data-act="paCancel">Cancel</button>' +
      '<button class="btn btn-on" data-act="paNext">' + next + '</button></div>';
  }
  function value(name) { var el = document.querySelector('#modal [name="' + name + '"]'); return el ? el.value.trim() : ''; }
  function open(options) {
    hooks = options || {};
    draft = { title: hooks.title || '', topic: '', style: 'routine', focus: '', secondFocus: '', note: '', minutes: '15', level: 'Beginner',
      format: 'Any', period: 'year', quarter: 'Q' + (Math.floor(C.today().getMonth() / 3) + 1), deadlineQuarter: 'Q4',
      count: '', subject: '', outcome: '', amount: '', saved: '', currency: '' };
    active = true; step = 0; plan = null; show();
  }
  function capture() {
    if (step === 0) draft.title = value('title');
    if (step === 1) ['topic','style','focus','secondFocus','note','minutes','level','format','period','quarter','deadlineQuarter','count','subject','outcome','amount','saved','currency'].forEach(function (k) {
      if (document.querySelector('#modal [name="' + k + '"]')) draft[k] = value(k);
    });
    if (step === 2 && plan) {
      plan.goal.title = value('goalTitle');
      plan.habits.forEach(function (h, i) { h.name = value(i === 0 ? 'habit' : 'weekly'); });
      if (draft.style === 'routine' && plan.habits[0]) plan.goal.first_step = plan.habits[0].name;
      plan.includeGoal = !!document.querySelector('#pa-goal:checked');
      plan.includeHabits = !!document.querySelector('#pa-habits:checked');
      Object.keys(plan.goal.quarters).forEach(function (q) {
        var el = document.querySelector('#modal [name="' + q + '"]');
        if (el) plan.goal.quarters[q] = el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      });
      plan.selectedBooks = plan.books.filter(function (b, i) { return !!document.getElementById('pa-book-' + i).checked; });
    }
  }
  function show() {
    var body = '', heading;
    if (step === 0) {
      heading = 'What would you like to achieve?';
      body = '<p class="muted">Describe one goal in your own words. You can create another plan afterwards.</p>' +
        field('Your goal', input('title', draft.title, 'maxlength="120" data-autofocus placeholder="For example, read 20 books this year"')) +
        '<p class="muted small">Suggestions are generated on this device. Review everything before saving.</p>' + actions(false, 'Personalise');
    } else if (step === 1) {
      var t = E.topic(draft.topic), routine = draft.style === 'routine', reading = routine && t && t.id === 'reading';
      heading = 'Personalise your plan';
      var focuses = t ? t.focuses : [];
      body = '<p class="muted">Choose what matters to you. You can leave the focus open.</p><div class="pa-fields">' +
        field('Goal category', select('topic', opt('', 'Custom goal', draft.topic) + E.topics.map(function (x) { return opt(x.id, x.id.charAt(0).toUpperCase() + x.id.slice(1), draft.topic); }).join(''))) +
        field('How should this goal be planned?', choices('style', [['routine','Build a routine'],['travel','Plan a trip'],['savings','Save towards a target'],['project','Complete a project'],['abstract','Explore an open-ended goal']], draft.style)) +
        (routine ? field('What do you want to improve?', select('focus', opt('', 'No specific focus', draft.focus) + focuses.map(function (x) { return opt(x, x, draft.focus); }).join(''))) : '') +
        (reading ? field('Second reading interest (optional)', select('secondFocus', opt('', 'None', draft.secondFocus) + focuses.map(function (x) { return opt(x, x, draft.secondFocus); }).join(''))) : '') +
        field('Anything else about your goal? (optional)', input('note', draft.note, 'maxlength="120" placeholder="For example, books about starting a business"')) +
        styleFields() +
        (routine ? field('Experience', select('level', ['Beginner','Intermediate','Experienced'].map(function (x) { return opt(x, x, draft.level); }).join(''))) +
        field('Time available per day', select('minutes', ['5','15','30','60'].map(function (x) { return opt(x, x + ' minutes', draft.minutes); }).join(''))) : '') +
        field('Plan for', select('period', opt('year', 'Full year', draft.period) + opt('quarter', 'One quarter', draft.period))) +
        (routine ? field('Quarter (used for a quarterly plan)', select('quarter', ['Q1','Q2','Q3','Q4'].map(function (x) { return opt(x, x, draft.quarter); }).join(''))) :
          field('Finish by quarter in ' + A.P.year, select('deadlineQuarter', ['Q1','Q2','Q3','Q4'].map(function (x) { return opt(x, x, draft.deadlineQuarter); }).join('')))) +
        (reading ? field('Book target (optional)', input('count', draft.count, 'type="number" min="1" max="1000"')) +
          field('Reading format', select('format', ['Any','Nonfiction','Fiction','Biography'].map(function (x) { return opt(x, x, draft.format); }).join(''))) : '') +
        '</div><p id="pa-error" class="muted small" role="status"></p>' + actions(true, 'Review suggestions');
    } else {
      heading = 'Review your suggestions';
      body = '<p class="muted">Edit or exclude anything before adding it. Existing entries will be kept. If cloud sync is enabled, saved items can sync with your planner.</p>' +
        '<div class="pa-fields"><label class="pa-check"><input id="pa-goal" type="checkbox"' + (plan.includeGoal === false ? '' : ' checked') + '> Add goal and milestones</label>' +
        field('Goal title', input('goalTitle', plan.goal.title, 'maxlength="120"')) +
        Object.keys(plan.goal.quarters).filter(function (q) { return plan.goal.quarters[q].length; }).map(function (q) {
          return field(q + ' milestones, one per line', '<textarea name="' + q + '" rows="3">' + esc(plan.goal.quarters[q].join('\n')) + '</textarea>');
        }).join('') +
        '<label class="pa-check"><input id="pa-habits" type="checkbox"' + (plan.includeHabits === false ? '' : ' checked') + '> Add optional routines</label>' +
        plan.habits.map(function (h, i) {
          return field(h.per === 'week' ? 'Weekly routine' : 'Daily routine', input(i === 0 ? 'habit' : 'weekly', h.name, 'maxlength="40"'));
        }).join('') +
        (plan.goal.target ? '<p class="muted small">Target: ' + esc(plan.goal.target.value + ' ' + plan.goal.target.unit) +
          (plan.startingCount ? ' · Already saved: ' + esc(plan.startingCount) : '') + '</p>' : '') +
        (plan.books.length ? '<h3>Suggested books</h3><p class="muted small">Select books to add to your Library.</p>' + plan.books.map(function (b, i) {
          var checked = !plan.selectedBooks || plan.selectedBooks.some(function (x) { return x.title === b.title; });
          return '<label class="pa-check"><input type="checkbox" id="pa-book-' + i + '"' + (checked ? ' checked' : '') + '> <span><b>' + esc(b.title) + '</b><small>' + esc(b.author + ' · ' + b.format + ' · Matches ' + b.topic + ' · ' + b.level) + '</small></span></label>';
        }).join('') : (draft.topic === 'reading' ? '<p class="muted small">No books match these preferences in the local catalogue. Go back to change the focus or format.</p>' : '')) +
        (draft.note ? '<p class="muted small">Your note for this plan: ' + esc(draft.note) + '</p>' : '') + '</div>' +
        '<div class="btn-row pa-actions"><button class="btn btn-quiet" data-act="paBack">Back</button><button class="btn btn-quiet" data-act="paCancel">Cancel</button><button class="btn btn-on" data-act="paSave">Add selected items</button></div>';
    }
    A.modal('<div class="pa-wizard"><p class="wizard-progress">Planning assistant · Step ' + (step + 1) + ' of 3</p><h2 class="ct">' + heading + '</h2>' + body + '</div>');
  }
  A.openPlannerAssistant = open;
  var closeModal = A.act.closeModal;
  A.act.closeModal = function () {
    if (active) {
      active = false;
      if (hooks.onCancel) { hooks.onCancel(); return; }
    }
    closeModal();
  };
  A.act.paOpen = function (el) { open({ title: el && el.getAttribute('data-title') || '' }); };
  A.act.paNext = function () {
    capture();
    if (step === 0) {
      if (!draft.title) { document.querySelector('#modal [name="title"]').focus(); return; }
      draft.topic = E.match(draft.title);
      draft.style = E.planningStyle(draft.title, draft.topic);
      if (!draft.subject) {
        var subject = draft.style === 'travel' ? draft.title.match(/\b(?:travel|trip|holiday|vacation)\s+to\s+(.+)/i) :
          draft.style === 'savings' ? draft.title.match(/\b(?:save|saving|savings)\s+(?:up\s+)?for\s+(.+)/i) : null;
        if (subject) draft.subject = subject[1].replace(/\s+this year$/i, '').trim().slice(0, 80);
      }
      var count = draft.title.match(/(\d+)\s+books?\b/i); if (count) draft.count = count[1];
      step = 1;
    } else if (step === 1) {
      var error = document.getElementById('pa-error');
      if (draft.style === 'travel' && draft.amount && (!Number.isFinite(+draft.amount) || +draft.amount < 0)) {
        if (error) error.textContent = 'Enter a non-negative travel budget or leave it blank.';
        return;
      }
      if (draft.style === 'savings' && ((draft.amount && (!Number.isFinite(+draft.amount) || +draft.amount <= 0)) ||
          (draft.saved && (!draft.amount || +draft.saved < 0 || +draft.saved > +draft.amount)))) {
        if (error) error.textContent = 'Enter a positive target and a saved amount between zero and the target.';
        return;
      }
      var today = C.today(), year = A.P.year, currentQ = Math.floor(today.getMonth() / 3) + 1;
      var endQ = draft.deadlineQuarter;
      var end = +endQ.slice(1);
      if (draft.style !== 'routine' && (year < today.getFullYear() || (year === today.getFullYear() && end < currentQ))) {
        if (error) error.textContent = 'That quarter has already passed for this planner year. Choose a later quarter.';
        return;
      }
      draft.startQuarter = 'Q' + (year === today.getFullYear() ? currentQ : 1);
      draft.monthsAvailable = year === today.getFullYear() ? Math.max(1, Math.min(draft.period === 'quarter' ? 3 : 12, end * 3 - today.getMonth())) :
        draft.period === 'quarter' ? 3 : end * 3;
      var request = Object.assign({}, draft);
      if (draft.style !== 'routine') request.quarter = endQ;
      plan = E.generate(request); step = 2;
    }
    show();
  };
  A.act.paBack = function () { capture(); step = Math.max(0, step - 1); show(); };
  A.act.paCancel = function () { A.act.closeModal(); };
  A.act.paSave = function () {
    capture();
    if (plan.includeGoal && !plan.goal.title) { document.querySelector('#modal [name="goalTitle"]').focus(); return; }
    if (hooks.beforeApply) hooks.beforeApply(plan);
    var added = 0, skipped = 0;
    if (plan.includeGoal) {
      if (A.P.goals.some(function (g) { return g.title.toLowerCase() === plan.goal.title.toLowerCase(); })) skipped++;
      else {
        var g = Object.assign({}, plan.goal, { id: GFX.uid('g'), color: C.COLORS[A.P.goals.length % C.COLORS.length] });
        GFX.saveGoal(g);
        if (plan.startingCount && g.target) C.store.obj('counts')[g.id] = plan.startingCount;
        added++;
      }
    }
    if (plan.includeHabits) added += A.addPlannedHabits(plan.habits);
    if (plan.selectedBooks && plan.selectedBooks.length) added += A.addPlannedBooks(plan.selectedBooks);
    A.save();
    active = false;
    if (hooks.afterApply) { hooks.afterApply(); return; }
    A.act.closeModal(); A.toast(added + ' items added.' + (skipped ? ' Existing goal kept.' : ''));
  };
  document.addEventListener('change', function (e) {
    if (step !== 1) return;
    if (e.target.matches('#modal [name="topic"]')) {
      capture(); draft.focus = ''; draft.secondFocus = '';
      draft.style = E.planningStyle(draft.title, draft.topic); show();
    } else if (e.target.matches('#modal [name="style"]')) {
      capture(); show();
    }
  });
  var goalsRender = A.screens.goals.render;
  A.screens.goals.render = function () {
    return '<div class="profile-action"><button class="btn btn-soft" data-act="paOpen">Plan a goal</button></div>' + goalsRender.apply(this, arguments);
  };
})();
