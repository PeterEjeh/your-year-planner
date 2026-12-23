const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../app/planning/engine.js');

test('all templates have questions and four milestones', () => {
  assert.equal(engine.topics.length, 24);
  for (const t of engine.topics) {
    assert.ok(t.focuses.length >= 3);
    assert.equal(t.milestones.length, 4);
    const plan = engine.generate({ title: t.id, topic: t.id, focus: t.focuses[0], period: 'year' });
    assert.equal(Object.values(plan.goal.quarters).flat().length, 4);
    assert.equal(plan.habits.length, 2);
  }
});

test('reading recommendations reflect both selected interests and format', () => {
  assert.equal(engine.match('I want to read 20 books'), 'reading');
  assert.equal(engine.match('Learn to cook more meals'), 'cooking');
  assert.equal(engine.match('Improve public speaking'), 'confidence');
  const plan = engine.generate({ title: 'Read 20 books', topic: 'reading', focus: 'Personal finance',
    secondFocus: 'Leadership', format: 'Nonfiction', level: 'Beginner', count: 20, period: 'year' });
  assert.equal(plan.goal.target.value, 20);
  assert.ok(plan.books.some(b => b.topic === 'Personal finance'));
  assert.ok(plan.books.some(b => b.topic === 'Leadership'));
  assert.ok(plan.books.every(b => b.format === 'Nonfiction'));
});

test('quarter plans stay in the chosen quarter and custom goals remain editable', () => {
  const plan = engine.generate({ title: 'Finish my project', topic: '', period: 'quarter', quarter: 'Q3' });
  assert.equal(plan.goal.quarters.Q3.length, 4);
  assert.equal(plan.goal.quarters.Q1.length, 0);
  assert.match(plan.goal.quarters.Q3[0], /Finish my project/);
  assert.equal(plan.books.length, 0);
});

test('unmatched book preferences return no recommendations', () => {
  assert.deepEqual(engine.recommend('Personal finance', 'Fiction', 'Beginner'), []);
  assert.equal(engine.match('Something entirely unusual'), '');
});

test('focus changes the actual routine and milestones', () => {
  const finance = engine.generate({ title: 'Read 20 books', topic: 'reading', focus: 'Personal finance' });
  const fiction = engine.generate({ title: 'Read 20 books', topic: 'reading', focus: 'Fiction' });
  assert.notEqual(finance.habits[1].name, fiction.habits[1].name);
  assert.notDeepEqual(finance.goal.quarters, fiction.goal.quarters);
});

test('travel creates project milestones without a daily habit', () => {
  const plan = engine.generate({ title: 'Travel to Japan', topic: 'travel', style: 'travel',
    subject: 'Japan', amount: 2000, currency: 'GBP', period: 'year', startQuarter: 'Q2', quarter: 'Q4' });
  assert.equal(plan.includeHabits, false);
  assert.equal(plan.goal.quarters.Q1.length, 0);
  assert.match(plan.goal.quarters.Q2[0], /Japan/);
  assert.match(plan.goal.why, /2000 GBP/);
});

test('savings uses the remaining target and available months', () => {
  assert.equal(engine.planningStyle('Save for a holiday', 'travel'), 'savings');
  const plan = engine.generate({ title: 'Save for a car', topic: 'saving', style: 'savings',
    amount: 1200, saved: 300, currency: 'GBP', monthsAvailable: 6, period: 'year', quarter: 'Q4' });
  assert.equal(plan.goal.target.value, 1200);
  assert.equal(plan.startingCount, 300);
  assert.match(Object.values(plan.goal.quarters).flat().join(' '), /150 GBP per month/);
});

test('open-ended plans use the user’s definition of success', () => {
  const plan = engine.generate({ title: 'Feel more balanced', style: 'abstract',
    outcome: 'More time for rest', subject: 'a quiet Sunday', period: 'quarter', quarter: 'Q3' });
  assert.match(plan.goal.quarters.Q3[0], /More time for rest/);
  assert.match(plan.goal.quarters.Q3[1], /quiet Sunday/);
  assert.equal(plan.goal.quarters.Q1.length, 0);
});
