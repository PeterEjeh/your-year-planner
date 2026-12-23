/* Local, deterministic planning suggestions. No network requests. */
(function (root) {
  var topics = [
    ['reading','read|reading|books|literature','Learning','Personal finance|Leadership|Personal growth|Fiction|General knowledge|Relationships|Career growth','Read 5 pages','Write down one useful idea','Choose a reading routine|Build a reading list|Apply a lesson|Review your favourite reads'],
    ['running','run|running|marathon|race','Health','General fitness|Distance|Speed|Enjoyment','Walk or jog for 10 minutes','Review your training week','Choose a comfortable starting routine|Build consistency gradually|Practice your chosen distance|Review progress and recover'],
    ['fitness','fitness|exercise|workout|strength|gym|fit','Health','Strength|Mobility|Endurance|Energy','Move for 5 minutes','Plan next week’s activity','Choose activities you enjoy|Build a steady routine|Adjust your routine|Review what works'],
    ['sleep','sleep|bedtime|rest','Health','Earlier bedtime|Regular schedule|Restful evenings','Start a short wind-down','Review your sleep routine','Notice your sleep pattern|Set a regular bedtime|Refine your evening routine|Review your progress'],
    ['saving','save|saving|savings|budget|budgeting','Money','Emergency fund|Spending awareness|Saving for a purchase','Record one expense','Review spending and savings','Review income and expenses|Choose a realistic savings amount|Review your saving routine|Reflect on your progress'],
    ['finance','finance|finances|financial|investing|invest|debt','Money','Financial literacy|Budgeting|Debt awareness','Review one finance concept','Review your financial notes','Identify questions to learn about|Study the basics|Apply one manageable change|Review what you learned'],
    ['career','career|job|promotion|work|business','Work','New role|Leadership|Communication|Project delivery','Spend 5 minutes on a career task','Review career progress','Define your direction|Build one relevant skill|Complete a practical project|Review results and next steps'],
    ['language','language|spanish|french|german|japanese|yoruba','Learning','Conversation|Vocabulary|Reading|Listening','Practice 5 words','Practice a short conversation','Choose a learning resource|Build a daily practice|Use the language in context|Review your progress'],
    ['study','study|course|learn|learning|exam','Learning','Academic study|Technical skills|Creative skills|General knowledge','Study for 5 minutes','Review your notes','Choose a learning resource|Practice the fundamentals|Apply what you learned|Review your knowledge'],
    ['writing','write|writing|novel|poem|author','Growth','Fiction|Nonfiction|Poetry|Journal writing','Write for 5 minutes','Review one piece of writing','Choose a writing project|Build a writing routine|Revise a draft|Review or share your work'],
    ['journaling','journal|journaling|reflect|reflection','Growth','Self-awareness|Gratitude|Planning|Emotional reflection','Write one sentence','Review your reflections','Choose a journal prompt|Build a writing routine|Explore recurring themes|Reflect on changes'],
    ['mindfulness','mindfulness|meditate|meditation|calm','Growth','Focus|Relaxation|Present awareness','Take one quiet minute','Reflect on your practice','Try a short practice|Build consistency|Explore a preferred practice|Review what helps'],
    ['relationships','relationship|family|friends|friendship|partner','Relationships','Family time|Friendships|Partnership|Communication','Send a thoughtful message','Plan a meaningful conversation','Choose who to spend time with|Build a regular connection|Plan a shared activity|Reflect together'],
    ['community','community|volunteer|volunteering|charity','Relationships','Volunteering|Local community|Mutual support','Check one community opportunity','Plan a contribution','Explore local opportunities|Try a suitable activity|Build a sustainable routine|Review your contribution'],
    ['cooking','cook|cooking|meals|meal|recipes','Home','Meal planning|Cooking basics|New recipes','Plan one meal','Try or review a recipe','Choose simple meals|Build a planning routine|Try new recipes|Review your favourites'],
    ['home','organise|organize|declutter|home|tidy','Home','Decluttering|Cleaning routines|Home organisation','Tidy one small area','Review one home task','Choose a small area|Build a simple routine|Work through another area|Review your system'],
    ['art','art|paint|painting|draw|drawing','Creativity','Drawing|Painting|Creative exploration','Sketch for 5 minutes','Review a creative piece','Choose materials and a subject|Practice a basic technique|Complete a small piece|Review your work'],
    ['photography','photography|photo|photos|camera','Creativity','Composition|Editing|Portraits|Nature','Take one photograph','Review your favourite photos','Choose a subject|Practice composition|Create a small series|Review your portfolio'],
    ['music','music|guitar|piano|instrument|singing','Creativity','Technique|Repertoire|Rhythm|Listening','Practice for 5 minutes','Review a practice recording','Choose a practice routine|Build foundational skills|Learn a piece|Review your progress'],
    ['coding','coding|programming|software|javascript|python','Learning','Programming basics|Projects|Problem solving|Web development','Practice one small exercise','Review a project task','Choose a learning path|Practice fundamentals|Build a small project|Review and improve it'],
    ['leadership','leadership|leader|manage|management','Work','Delegation|Feedback|Team communication','Prepare one useful question','Reflect on a team interaction','Identify a leadership skill|Practice feedback|Apply a team improvement|Review lessons learned'],
    ['confidence','confidence|confident|public speaking|presentation','Growth','Public speaking|Communication|Self-confidence','Practice a short introduction','Reflect on a conversation','Choose a safe practice setting|Practice regularly|Try a new opportunity|Review your progress'],
    ['faith','faith|spiritual|spirituality|prayer|religion','Growth','Reflection|Prayer|Study|Community','Spend 5 minutes on your chosen practice','Reflect on your practice','Choose a meaningful practice|Build a regular routine|Explore a chosen topic|Reflect on your growth'],
    ['travel','travel|trip|holiday|vacation','Life','Trip planning|Travel budget|Local exploration','Review one travel detail','Review your trip plan','Choose a destination and budget|Research practical details|Confirm your plans|Reflect on the experience']
  ].map(function (r) {
    return { id: r[0], words: r[1].split('|'), area: r[2], focuses: r[3].split('|'),
      habit: r[4], weekly: r[5], milestones: r[6].split('|') };
  });
  var books = [
    ['Atomic Habits','James Clear','Personal growth','Beginner','Nonfiction'],
    ['The Psychology of Money','Morgan Housel','Personal finance','Beginner','Nonfiction'],
    ['The Simple Path to Wealth','JL Collins','Personal finance','Beginner','Nonfiction'],
    ['Your Money or Your Life','Vicki Robin and Joe Dominguez','Personal finance','Intermediate','Nonfiction'],
    ['The Effective Executive','Peter F. Drucker','Leadership','Intermediate','Nonfiction'],
    ['The Coaching Habit','Michael Bungay Stanier','Leadership','Beginner','Nonfiction'],
    ['Dare to Lead','Brené Brown','Leadership','Intermediate','Nonfiction'],
    ['Deep Work','Cal Newport','Personal growth','Intermediate','Nonfiction'],
    ['Four Thousand Weeks','Oliver Burkeman','Personal growth','Beginner','Nonfiction'],
    ['Man’s Search for Meaning','Viktor E. Frankl','General knowledge','Intermediate','Nonfiction'],
    ['A Short History of Nearly Everything','Bill Bryson','General knowledge','Beginner','Nonfiction'],
    ['The Body','Bill Bryson','General knowledge','Beginner','Nonfiction'],
    ['Pride and Prejudice','Jane Austen','Fiction','Intermediate','Fiction'],
    ['Things Fall Apart','Chinua Achebe','Fiction','Beginner','Fiction'],
    ['The Alchemist','Paulo Coelho','Fiction','Beginner','Fiction'],
    ['The Hobbit','J. R. R. Tolkien','Fiction','Beginner','Fiction'],
    ['Long Walk to Freedom','Nelson Mandela','Leadership','Intermediate','Biography'],
    ['I Know Why the Caged Bird Sings','Maya Angelou','General knowledge','Intermediate','Biography'],
    ['The Seven Principles for Making Marriage Work','John Gottman and Nan Silver','Relationships','Beginner','Nonfiction'],
    ['Nonviolent Communication','Marshall B. Rosenberg','Relationships','Intermediate','Nonfiction'],
    ['Mindset','Carol S. Dweck','Personal growth','Beginner','Nonfiction'],
    ['The Lean Startup','Eric Ries','Career growth','Intermediate','Nonfiction'],
    ['Range','David Epstein','Career growth','Beginner','Nonfiction'],
    ['The Design of Everyday Things','Don Norman','General knowledge','Intermediate','Nonfiction']
  ].map(function (r) { return { title: r[0], author: r[1], topic: r[2], level: r[3], format: r[4] }; });
  // Focus-specific routines take precedence over the general template.
  var focusPlans = {
    'reading:Personal finance': ['Read 5 pages', 'Note one finance concept', 'Choose introductory finance books|Explore budgeting and saving|Study a new finance topic|Review lessons you can apply'],
    'reading:Leadership': ['Read 5 pages', 'Note one leadership lesson', 'Choose a leadership reading list|Explore communication and feedback|Apply one leadership lesson|Review your reading notes'],
    'reading:Personal growth': ['Read 5 pages', 'Try one idea from your reading', 'Choose a growth topic|Build a reading routine|Apply a useful idea|Review what helped'],
    'reading:Fiction': ['Read 5 pages', 'Note a favourite scene', 'Choose stories you enjoy|Explore a new author|Try a different genre|Review your favourite stories'],
    'reading:Relationships': ['Read 5 pages', 'Note one communication idea', 'Choose a relationship topic|Explore communication books|Try a useful practice|Review what you learned'],
    'reading:Career growth': ['Read 5 pages', 'Note one career lesson', 'Identify a career skill|Read about that skill|Apply one idea at work|Review your progress'],
    'reading:General knowledge': ['Read 5 pages', 'Write down one new fact', 'Choose a subject to explore|Read an introductory book|Explore another subject|Review your favourite insights'],
    'saving:Spending awareness': ['Record one expense', 'Review spending by category', 'Track current spending|Identify recurring costs|Try one spending adjustment|Review your spending pattern'],
    'saving:Emergency fund': ['Record one expense', 'Review your savings progress', 'Estimate essential expenses|Choose a manageable saving amount|Review your saving routine|Review your emergency fund'],
    'finance:Budgeting': ['Review one budget category', 'Review your weekly budget', 'List income and expenses|Draft a monthly budget|Adjust categories as needed|Review your budget routine'],
    'career:New role': ['Review one role requirement', 'Review one application task', 'Identify suitable roles|Build a relevant skill|Prepare applications|Review your search'],
    'career:Leadership': ['Prepare one useful question', 'Reflect on a team interaction', 'Identify a leadership skill|Practice giving feedback|Apply a team improvement|Review lessons learned'],
    'language:Conversation': ['Practice a short phrase', 'Have a short practice conversation', 'Learn useful introductions|Practice everyday phrases|Hold short conversations|Review speaking progress'],
    'fitness:Mobility': ['Try a gentle mobility movement', 'Review your movement routine', 'Choose comfortable movements|Build a gentle routine|Adjust based on comfort|Review your progress'],
    'relationships:Family time': ['Send a thoughtful message', 'Plan time with family', 'Choose a way to connect|Build a regular check-in|Plan a shared activity|Reflect on your time together'],
    'cooking:Meal planning': ['Plan one meal', 'Review next week’s meals', 'List meals you enjoy|Build a weekly plan|Try a new recipe|Review your meal routine']
  };
  function match(text) {
    var words = String(text || '').toLowerCase().match(/[a-z0-9]+/g) || [];
    var phrase = ' ' + words.join(' ') + ' ';
    var ranked = topics.map(function (t) {
      return { topic: t, score: t.words.reduce(function (n, w) {
        if (phrase.indexOf(' ' + w + ' ') < 0) return n;
        return n + (['learn','learning','work','home','fit','save'].indexOf(w) >= 0 ? 0.25 : 1);
      }, 0) };
    }).sort(function (a, b) { return b.score - a.score; });
    return ranked[0].score ? ranked[0].topic.id : '';
  }
  function topic(id) { return topics.find(function (t) { return t.id === id; }); }
  function recommend(focus, format, level) {
    return books.filter(function (b) { return b.topic === focus && (!format || format === 'Any' || b.format === format); })
      .sort(function (a, b) { return Number(b.level === level) - Number(a.level === level); }).slice(0, 4);
  }
  function mixedBooks(focus, second, format, level) {
    var first = recommend(focus, format, level), other = second && second !== focus ? recommend(second, format, level) : [];
    var result = [];
    for (var i = 0; i < 4 && result.length < 4; i++) {
      if (first[i]) result.push(first[i]);
      if (other[i] && result.length < 4) result.push(other[i]);
    }
    return result;
  }
  function planningStyle(title, id) {
    if (id === 'saving' || /\b(save|saving|savings)\b/i.test(title)) return 'savings';
    if (id === 'travel') return 'travel';
    if (id === 'reading') return 'routine';
    if (/\b(happier|confidence|confident|balance|purpose|fulfilled|fulfilment)\b/i.test(title)) return 'abstract';
    if (!id) return 'abstract';
    if (['career','writing','home','photography','coding','art','music','cooking'].indexOf(id) >= 0) return 'project';
    return 'routine';
  }
  function stagedPlan(input, t) {
    var style = input.style, qs = { Q1: [], Q2: [], Q3: [], Q4: [] };
    var end = /^Q[1-4]$/.test(input.quarter) ? +input.quarter[1] : 4;
    var start = /^Q[1-4]$/.test(input.startQuarter) ? +input.startQuarter[1] : 1;
    var slots = [];
    if (input.period === 'quarter') slots = ['Q' + end];
    else for (var n = Math.min(start, end); n <= end; n++) slots.push('Q' + n);
    var subject = (input.subject || '').trim(), outcome = (input.outcome || '').trim();
    var amount = +input.amount, saved = Math.max(0, +input.saved || 0);
    var unit = (input.currency || '').trim() || 'amount';
    var stages, first, weekly, target = null, detail = '';
    if (style === 'travel') {
      var place = subject || 'your destination';
      stages = ['Choose dates and a budget for ' + place, 'Compare transport and accommodation',
        'Confirm bookings and travel requirements', 'Prepare for and take your trip to ' + place];
      first = stages[0]; weekly = 'Review travel arrangements';
      detail = subject ? 'Destination: ' + subject : '';
      if (Number.isFinite(amount) && amount > 0) detail += (detail ? ' — ' : '') + 'Budget: ' + amount + ' ' + unit;
    } else if (style === 'savings') {
      var valid = Number.isFinite(amount) && amount > 0 && Number.isFinite(saved) && saved <= amount;
      if (valid) target = { value: amount, unit: unit };
      var remaining = valid ? Math.max(0, amount - saved) : null;
      stages = ['Review the savings target and current balance', 'Choose a manageable contribution schedule',
        'Review progress and adjust contributions', 'Check the balance against your target'];
      if (remaining === 0) stages = ['Confirm your target is reached', 'Review what helped you save', 'Decide what to do next'];
      else if (remaining !== null) {
        var months = +input.monthsAvailable > 0 ? +input.monthsAvailable :
          input.period === 'quarter' ? 3 : Math.max(1, (end - Math.min(start, end) + 1) * 3);
        stages[1] = 'Plan contributions of about ' + (Math.ceil(remaining / months * 100) / 100) + ' ' + unit + ' per month';
      }
      first = stages[0]; weekly = 'Review savings progress';
      detail = subject ? 'Saving for: ' + subject : '';
    } else if (style === 'abstract') {
      stages = ['Define what success would look like', 'Choose one small experiment',
        'Review what changed and adjust', 'Reflect on progress and choose next steps'];
      if (outcome) stages[0] = 'Define success — ' + outcome;
      if (subject) stages[1] = 'Try one small step toward ' + subject;
      first = stages[1]; weekly = 'Reflect on what changed';
    } else {
      stages = ['Define the outcome and list the tasks', 'Complete the first part',
        'Finish the remaining work', 'Review the result against your goal'];
      if (outcome) stages[0] += ' — ' + outcome;
      if (subject) stages[1] += ' — ' + subject;
      first = stages[0]; weekly = 'Review the next project task';
    }
    stages.forEach(function (s, i) { qs[slots[Math.min(slots.length - 1, Math.floor(i * slots.length / stages.length))]].push(s); });
    return { goal: { title: input.title.trim(), why: [detail, outcome, input.note].filter(Boolean).join(' — '),
      area: style === 'savings' ? 'Money' : t.area || 'Life', first_step: first, quarters: qs, target: target },
      habits: [{ name: weekly, per: 'week', times: 1 }], includeHabits: false,
      startingCount: style === 'savings' && target ? saved : 0, books: [] };
  }
  function generate(input) {
    var t = topic(input.topic) || { area: 'Life', habit: 'Take one small step', weekly: 'Review your progress',
      milestones: ['Define your first step', 'Build a routine', 'Review and adjust', 'Reflect on progress'] };
    if (['travel','savings','project','abstract'].indexOf(input.style) >= 0) return stagedPlan(input, t);
    var focusPlan = focusPlans[t.id + ':' + input.focus];
    if (focusPlan) t = Object.assign({}, t, { habit: focusPlan[0], weekly: focusPlan[1], milestones: focusPlan[2].split('|') });
    var qs = { Q1: [], Q2: [], Q3: [], Q4: [] }, q = input.quarter || 'Q1';
    if (input.period === 'quarter') qs[q] = t.milestones.slice();
    else ['Q1','Q2','Q3','Q4'].forEach(function (k, i) { qs[k] = [t.milestones[i]]; });
    var habit = t.habit;
    if (!t.id) {
      qs[input.period === 'quarter' ? q : 'Q1'][0] = 'Define a first step for ' + input.title.trim();
    }
    if (+input.minutes >= 30 && t.id === 'reading') habit = 'Read for 15 minutes';
    if (input.focus && !focusPlan && t.focuses && t.id !== 'reading') {
      qs[input.period === 'quarter' ? q : 'Q1'][0] += ' — ' + input.focus;
    }
    if (input.focus && !focusPlan && t.id === 'reading') {
      qs[input.period === 'quarter' ? q : 'Q2'][input.period === 'quarter' ? 1 : 0] += ' — ' + input.focus;
    }
    return { goal: { title: input.title.trim(), why: [input.focus, input.secondFocus, input.note].filter(Boolean).join(' — '), area: t.area, first_step: habit, quarters: qs,
      target: Number.isFinite(+input.count) && +input.count > 0 && +input.count <= 1000 && t.id === 'reading' ? { value: Math.round(+input.count), unit: 'books' } : null },
      habits: [{ name: habit, per: 'day', times: 1 }, { name: t.weekly, per: 'week', times: 1 }],
      books: mixedBooks(input.focus, input.secondFocus, t.id === 'reading' ? input.format : 'Any', input.level) };
  }
  var api = { topics: topics, books: books, match: match, topic: topic, recommend: recommend, generate: generate, planningStyle: planningStyle };
  root.PlannerEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
