const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const engine = require('../app/planning/engine.js');

test('wizard reviews a plan before adding selected items', () => {
  let html = '', fields = {}, saved = [], habits = [], books = [];
  const app = {
    act: { closeModal() {} }, screens: { goals: { render() {} } },
    P: { goals: [], mod: { books: {} } }, modal: x => { html = x; },
    addPlannedHabits: x => { habits.push(...x); return x.length; },
    addPlannedBooks: x => { books.push(...x); return x.length; }, save() {}, toast() {}
  };
  const document = {
    addEventListener() {},
    querySelector(s) {
      const m = s.match(/name="([^"]+)"/);
      if (m) return Object.hasOwn(fields, m[1]) ? { value: fields[m[1]], focus() {} } : null;
      if (s.includes('#pa-goal:checked') || s.includes('#pa-habits:checked')) return {};
      return null;
    },
    getElementById() { return { checked: true }; }
  };
  const context = { App: app, PlannerEngine: engine, C: { esc: String, today: () => new Date(2027, 0, 1),
    COLORS: ['sage'] }, document, GFX: { uid: () => 'g1', saveGoal: g => saved.push(g) } };
  vm.runInNewContext(fs.readFileSync('app/sections/planner-assistant.js', 'utf8'), context);
  app.openPlannerAssistant();
  fields = { title: 'Read 20 books' }; app.act.paNext();
  assert.match(html, /Personalise your plan/);
  fields = { topic: 'reading', focus: 'Personal finance', secondFocus: 'Leadership',
    format: 'Nonfiction', level: 'Beginner', minutes: '15', period: 'year', quarter: 'Q1', count: '20', note: '' };
  app.act.paNext();
  assert.match(html, /Review your suggestions/);
  assert.equal(saved.length, 0);
  fields = { goalTitle: 'Read 20 books', habit: 'Read 5 pages', weekly: 'Note a lesson', Q1: 'Start', Q2: 'Practice', Q3: 'Apply', Q4: 'Review' };
  app.act.paSave();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].target.value, 20);
  assert.equal(habits.length, 2);
  assert.ok(books.length > 0);
});
