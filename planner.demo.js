/* The demo planner (Maya). Your own planner goes in my-planner.js, which Claude writes for you.
   The format is described in docs/schema.md. */
window.PLANNER = {
  demo: true,
  name: "Maya",
  // year: 2027,        // leave out to use the coming year
  theme: "meadow",      // "meadow", "blush" or "summit"
  word_of_the_year: "steady",
  intro: "Calm, strong, free.",

  look_back: {
    word: "full",
    line: "A full, fast year. Good work, too little rest.",
    best: ["The week by the sea in August", "Getting the new job", "Learning to make proper bread"],
    learned: ["I need mornings to myself", "Saying no is a kindness too"],
    stop: "Answering work messages in bed"
  },

  areas: [
    { name: "Health", color: "sage", icon: "heart", score: 5 },
    { name: "Work", color: "blue", icon: "code", score: 7 },
    { name: "Money", color: "sand", icon: "jar", score: 5 },
    { name: "Love and friends", color: "pink", icon: "people", score: 7 },
    { name: "Rest", color: "lilac", icon: "moon", score: 3 },
    { name: "Growth", color: "peach", icon: "sprout", score: 6 },
    { name: "Home", color: "sage", icon: "home", score: 6 },
    { name: "Fun", color: "pink", icon: "spark", score: 4 }
  ],

  goals: [
    {
      title: "Run a 10K race",
      area: "Health", color: "sage",
      why: "To feel strong in my body again, and to finish something hard.",
      quarters: {
        Q1: ["Run three times a week for four weeks", "Run 3K without stopping"],
        Q2: ["Run 5K comfortably", "Sign up for an autumn 10K"],
        Q3: ["Run 8K", "A long run every Sunday"],
        Q4: ["Race day", "Rest, then a celebration breakfast"]
      },
      first_step: "Lay out your running shoes on Sunday night and do a 20-minute walk-run on Monday."
    },
    {
      title: "Read 12 books",
      area: "Growth", color: "lilac",
      why: "Less scrolling, more stories.",
      target: { value: 12, unit: "books" },
      quarters: {
        Q1: ["Finish three books", "Make a list of ten books to read"],
        Q2: ["Read one book in Spanish, even a short one"],
        Q3: ["Reach eight books", "Read outside on a summer evening"],
        Q4: ["Book twelve", "Pick a favourite of the year"]
      },
      first_step: "Put a book on your pillow so it's the last thing you see at night."
    },
    {
      title: "Save for Lisbon",
      area: "Money", color: "sand",
      why: "A week in the sun that is paid for before I go.",
      quarters: {
        Q1: ["Set up a standing order on payday", "Cancel two unused subscriptions"],
        Q2: ["Book flights", "Halfway to the target"],
        Q3: ["Book the flat", "Go!"],
        Q4: ["Start next year's jar"]
      },
      first_step: "Open a separate savings pot and name it Lisbon."
    },
    {
      title: "Hold a simple conversation in Spanish",
      area: "Growth", color: "peach",
      why: "So Lisbon's neighbours (and Spain next) feel closer.",
      quarters: {
        Q1: ["Ten minutes of practice a day", "Learn 300 words"],
        Q2: ["Find a conversation partner online"],
        Q3: ["Order dinner in Spanish without English"],
        Q4: ["A 20-minute conversation", "Watch a film without subtitles"]
      },
      first_step: "Download a language app and do lesson one on 1 January."
    }
  ],

  habits: [
    { name: "Morning walk", icon: "walk", color: "sage", target: { per: "day", times: 1 } },
    { name: "Read 20 pages", icon: "book", color: "lilac", target: { per: "day", times: 1 } },
    { name: "Stretch", icon: "lotus", color: "pink", target: { per: "day", times: 1 } },
    { name: "Phone away by 10", icon: "phone", color: "blue", target: { per: "day", times: 1 } },
    { name: "Run", icon: "shoe", color: "peach", target: { per: "week", times: 3 } },
    { name: "Spanish practice", icon: "globe", color: "sand", target: { per: "day", times: 1 } }
  ],

  week: {
    busy_days: ["mon", "wed"],
    note: "Mondays and Wednesdays are full. Keep evenings light.",
    blocks: [
      { day: "mon", start: "09:00", end: "17:30", title: "Work", color: "blue" },
      { day: "tue", start: "09:00", end: "17:30", title: "Work", color: "blue" },
      { day: "tue", start: "19:00", end: "20:00", title: "Run", color: "peach" },
      { day: "wed", start: "09:00", end: "18:30", title: "Work", color: "blue" },
      { day: "thu", start: "09:00", end: "17:30", title: "Work", color: "blue" },
      { day: "thu", start: "19:00", end: "20:00", title: "Run", color: "peach" },
      { day: "fri", start: "09:00", end: "15:00", title: "Work", color: "blue" },
      { day: "fri", start: "18:30", end: "21:00", title: "Friends", color: "pink" },
      { day: "sat", start: "08:30", end: "10:00", title: "Long run", color: "peach" },
      { day: "sat", start: "11:00", end: "13:00", title: "Market", color: "sand" },
      { day: "sun", start: "10:00", end: "11:00", title: "Sunday reset", color: "lilac" },
      { day: "sun", start: "18:00", end: "20:30", title: "Family dinner", color: "sage" }
    ]
  },

  vision: [
    { caption: "Swim in the sea", art: "sea" },
    { caption: "Strong legs, clear head", art: "mountains" },
    { caption: "Read more, scroll less", art: "books" },
    { caption: "A calm home", art: "home" },
    { caption: "Lisbon at dusk", art: "city" },
    { caption: "Slow Sunday mornings", art: "cafe" }
  ],

  journal_prompts: [
    "What made today feel like yours?",
    "What are you proud of this week, even if it's small?",
    "What would make tomorrow ten percent easier?",
    "Who made you smile today?",
    "What did your body need today?",
    "What are you looking forward to?",
    "What can you let go of tonight?"
  ],

  sunday_review: [
    "What went well this week?",
    "What felt heavy?",
    "Did I rest enough?",
    "One thing to carry into next week"
  ],

  dates: [
    { date: "01-09", title: "Dinner with the old crew", kind: "event" },
    { date: "03-14", title: "Mum's birthday", kind: "birthday" },
    { date: "05-02", title: "Our anniversary", kind: "anniversary" },
    { date: "07-21", title: "Best friend's birthday", kind: "birthday" },
    { date: "10-04", title: "10K race day", kind: "event" },
    { date: "12-24", title: "Home for the holidays", kind: "event" }
  ],

  modules: {
    water: { glasses: 8 },
    mood: true,
    journal: true,
    sunday_review: true,
    look_back: true,
    life_wheel: true,
    travel: {
      dreams: ["Japan in cherry blossom season", "Northern lights in Norway", "A slow train across Italy"],
      trips: [
        { place: "Copenhagen", art: "city", start: "02-19", end: "02-22", budget: 600,
          packing: ["Passport", "Warm coat", "Gloves", "Swimsuit", "Phone charger"],
          plan: ["Land, bikes, cinnamon buns", "Harbour sauna and a cold swim", "Design museum, then Tivoli lights", "Slow breakfast, fly home"],
          memory: "Cinnamon buns every morning, bikes everywhere, and that sauna by the harbour after the coldest swim of my life." },
        { place: "Lisbon", art: "sea", start: "06-12", end: "06-19", budget: 1400,
          packing: ["Passport", "Sandals", "Linen shirt", "Sunscreen", "Running shoes", "A paperback", "Phrasebook"],
          plan: ["Arrive, walk to the river at sunset", "Trams and the castle", "Day trip to Sintra", "Beach day in Cascais", "Markets and pastries", "Slow morning, last swim"] },
        { place: "The Lake District", art: "mountains", start: "09-18", end: "09-21", budget: 450,
          packing: ["Walking boots", "Rain jacket", "Flask"],
          plan: ["Drive up, pub dinner", "Long walk around the lake", "Boat across, home"] }
      ]
    },
    things: {
      items: ["Swim in the sea", "Bake a loaf from scratch", "See a sunrise on purpose", "Write a letter by hand", "Run 10K", "Try pottery", "A night with no screens",
        "Visit a new city", "Grow tomatoes", "Learn ten songs on ukulele", "Picnic in the park", "Read a book in Spanish", "Go to a gig alone", "Cook for friends",
        "Volunteer for a day", "Paint the hallway", "A day trip by train", "Watch a meteor shower", "Make a photo book", "Sleep under the stars",
        "Learn to make pasta", "Go to a museum alone", "Donate a bag of clothes", "Call grandma every week", "Dance at a wedding", "Climb a hill at dawn", "Say yes to something new"]
    },
    monthly: {
      intentions: { "1": "Begin gently", "2": "Build the routine", "3": "Get outside more", "4": "Spring clean", "5": "Say yes", "6": "Sun and slowness", "7": "Long evenings outside", "8": "Rest before the race", "9": "Back to the books", "10": "Race month: trust the training", "11": "Cosy and kind", "12": "Close the year gently" },
      focus: { "6": ["Swim in the sea", "Leave the laptop at home in Lisbon"], "7": ["Picnic in the park", "Learn two ukulele songs"] }
    },
    year_review: true,
    money: {
      currency: "£",
      jars: [{ name: "Lisbon", target: 1400 }, { name: "Rainy day", target: 3000 }, { name: "New bike", target: 600 }],
      budget: { income: 2600, plan: [{ label: "Rent", amount: 950 }, { label: "Food", amount: 320 }, { label: "Bills", amount: 180 }, { label: "Travel", amount: 120 }, { label: "Fun", amount: 150 }, { label: "Savings", amount: 400 }] }
    },
    health: { workouts: ["Run", "Yoga", "Walk", "Swim", "Strength"], weekly_minutes: 150, sleep_goal: 8, steps_goal: 8000, cycle: true },
    people: {
      see_more: ["My sister", "Grandma", "The old crew from uni", "Neighbours upstairs"],
      gifts: {
        "Mum": ["Pottery class for two", "That lavender hand cream", "Framed photo from Lisbon"],
        "Best friend": ["Concert tickets", "A good notebook", "Breakfast somewhere new"],
        "Grandma": ["Large-print crossword book", "Bulbs for her window box"],
        "My sister": ["Running socks", "The Piranesi audiobook"]
      }
    },
    home: {
      meals: true,
      projects: [
        { name: "Paint the hallway", steps: ["Pick a colour", "Buy paint and tape", "Fill the cracks", "First coat", "Second coat"] },
        { name: "Fix the wobbly shelf", steps: ["Find the wall plugs", "Re-drill and hang"] },
        { name: "Plants on the balcony", steps: ["Measure the railing", "Buy planters", "Herbs and tomatoes in"] },
        { name: "Clear the box room", steps: ["Sort into keep, give, bin", "Charity shop run", "Put up shelves"] }
      ]
    },
    learning: { skills: [{ name: "Spanish", total: 120, unit: "lessons" }, { name: "Ukulele", total: 10, unit: "songs" }, { name: "Watercolour basics", total: 12, unit: "classes", color: "peach" }] },
    books: {
      goal: 12,
      shelf: [
        { title: "Tomorrow, and Tomorrow, and Tomorrow", author: "Gabrielle Zevin", status: "done", rating: 5 },
        { title: "Braiding Sweetgrass", author: "Robin Wall Kimmerer", status: "done", rating: 5 },
        { title: "The Midnight Library", author: "Matt Haig", status: "done", rating: 3 },
        { title: "Four Thousand Weeks", author: "Oliver Burkeman", status: "reading", pages: 288 },
        { title: "Piranesi", author: "Susanna Clarke", status: "want" },
        { title: "Klara and the Sun", author: "Kazuo Ishiguro", status: "want" },
        { title: "The Overstory", author: "Richard Powers", status: "done", rating: 4 },
        { title: "A Gentleman in Moscow", author: "Amor Towles", status: "want" },
        { title: "Small Things Like These", author: "Claire Keegan", status: "done", rating: 4 },
        { title: "Lessons in Chemistry", author: "Bonnie Garmus", status: "want" },
        { title: "The Hobbit", author: "J.R.R. Tolkien", status: "want" }
      ],
      watch: [{ title: "Past Lives", kind: "film", seen: true, rating: 5 }, { title: "Slow Horses", kind: "show" }, { title: "Perfect Days", kind: "film" }, { title: "Shogun", kind: "show" }]
    },
    gratitude: true
  }
};
