/* =====================================================================
   data.js  (Builder C)  Everything on a bagel v2
   The one DATA global. Inlined by build.py before the engine, at the DATA marker.
   Every number here traces to a file in plan/data/ (named per block) or to
   plan/REAL-WORLD.md. No money, box office, runtime or cut length.
   ===================================================================== */
const DATA = {
  /* plan/data/genres.csv: genre labels across four sources (fetched 2026-12-03).
     sources = how many of the four use the label. IMDb, TMDb and Letterboxd blocked fetching. */
  genreSources: ['Rotten Tomatoes', 'AllMovie', 'FilmAffinity', 'Wikipedia'],
  genres: [
    { label: 'Comedy', sources: 4, sourceNames: ['Rotten Tomatoes', 'AllMovie', 'FilmAffinity', 'Wikipedia'] },
    { label: 'Science fiction', sources: 4, sourceNames: ['Rotten Tomatoes', 'AllMovie', 'FilmAffinity', 'Wikipedia'] },
    { label: 'Fantasy', sources: 4, sourceNames: ['Rotten Tomatoes', 'AllMovie', 'FilmAffinity', 'Wikipedia'] },
    { label: 'Adventure', sources: 2, sourceNames: ['Rotten Tomatoes', 'AllMovie'] },
    { label: 'Action', sources: 2, sourceNames: ['AllMovie', 'FilmAffinity'] },
    { label: 'Martial arts', sources: 2, sourceNames: ['FilmAffinity', 'Wikipedia'] },
    { label: 'Drama', sources: 2, sourceNames: ['AllMovie', 'Wikipedia'] },
    { label: 'Family relationships', sources: 1, sourceNames: ['FilmAffinity'] },
    { label: 'Time travel', sources: 1, sourceNames: ['FilmAffinity'] },
    { label: 'Absurdist', sources: 1, sourceNames: ['Wikipedia'] },
    { label: 'Animation', sources: 1, sourceNames: ['Wikipedia'] }
  ],

  /* The six things pulling at Evelyn in the first ten minutes (Aaron's essay, "Our attention, split a dozen ways"). */
  tasks: ['Taxes', "Dad's breakfast", "A customer's laundry", 'The party', 'Joy', 'Waymond'],

  /* plan/data/attention.json. screen: Gloria Mark (UC Irvine), average seconds on one screen before
     switching; three published study periods, approximate. wanderPct: Killingsworth and Gilbert (2010). */
  attention: {
    screen: [['2003 to 2004', 150], ['2012', 75], ['about 2016 to 2021', 47]],
    wanderPct: 46.9,
    screenSource: 'Gloria Mark, UC Irvine',
    screenUrl: 'https://www.universityofcalifornia.edu/news/cant-pay-attention-youre-not-alone',
    wanderSource: 'Killingsworth and Gilbert, Science, 2010',
    wanderUrl: 'https://news.harvard.edu/gazette/story/2010/11/wandering-mind-not-a-happy-mind/'
  },

  /* v1's four sourced frame shapes (data/research.json film.aspect_ratios; sources in About the numbers).
     1.85:1 as everyday life is an inference from the disc spec. icon is kept for v1's dotted icons. */
  frames: [
    { name: 'Memories and flashbacks', short: 'Memories', label: '4:3', r: 4 / 3, icon: 'rewind', note: 'Cinematographer Larkin Seiple shot the flashbacks in 4:3 to feel like a memory.' },
    { name: 'Everyday life: the laundromat and the tax office', short: 'Everyday life', label: '1.85:1', r: 1.85, icon: 'washer', note: 'The film\'s main frame. The disc is 1.85:1 with some 2.39:1 scenes.' },
    { name: 'The hot dog fingers universe', short: 'Hot dog fingers', label: '2:1', r: 2, icon: 'hotdog', note: 'Shot in a 2:1 frame in ketchup and mustard tones.' },
    { name: 'The big action moments', short: 'Big action', label: '2.39:1', r: 2.39, icon: 'film', note: 'The frame widens for Waymond\'s fight. 2.39:1 is the classic widescreen shape.' }
  ],

  /* Rock captions: left empty on purpose (no film text on the page). */
  rocks: { captions: [] },

  /* plan/data/atus-day-ring-2025.csv: American Time Use Survey 2025 annual averages, people 15 and older.
     slots = ten-minute slots by largest remainder on minutes / 10, summing to exactly 144.
     order is the ring's order (B's four colour groups: sleep and personal care, work and school, chores, meals and the rest
     with laundry first and admin last, then TV and free time). ATUS has no time of day, so this is a grouping, not a schedule.
     adminNote: plan/data/taxes-in-atus.json (financial management 0.03 h a day, about 2 minutes).
     socialNote: plan/data/atus-socializing-2003-2025.csv (0.78 h in 2003, 0.58 h in 2025). */
  day: {
    slots: 144,
    rows: [
      { key: 'sleep', label: 'Sleep', minutes: 541.8, slots: 54, group: 'personal care' },
      { key: 'care', label: 'Getting ready and other personal care', minutes: 46.2, slots: 5, group: 'personal care' },
      { key: 'eat', label: 'Eating and drinking', minutes: 72.6, slots: 7, group: 'eating' },
      { key: 'work', label: 'Work', minutes: 199.2, slots: 20, group: 'work' },
      { key: 'school', label: 'School and classes', minutes: 26.4, slots: 3, group: 'education' },
      { key: 'chores', label: 'Cooking, cleaning and other housework', minutes: 99.0, slots: 10, group: 'household' },
      { key: 'laundry', label: 'Laundry', minutes: 10.2, slots: 1, group: 'household' },
      { key: 'admin', label: 'Bills and household admin', minutes: 10.2, slots: 1, group: 'household' },
      { key: 'shop', label: 'Shopping and errands', minutes: 41.4, slots: 4, group: 'purchasing' },
      { key: 'family', label: 'Caring for people at home', minutes: 29.4, slots: 3, group: 'caring' },
      { key: 'helping', label: 'Helping people outside the home', minutes: 9.0, slots: 1, group: 'caring' },
      { key: 'civic', label: 'Volunteering, civic and religious activities', minutes: 16.8, slots: 2, group: 'civic' },
      { key: 'tv', label: 'Watching TV', minutes: 156.6, slots: 16, group: 'leisure' },
      { key: 'social', label: 'Socializing', minutes: 34.8, slots: 3, group: 'leisure' },
      { key: 'calls', label: 'Phone calls, mail and email', minutes: 11.4, slots: 1, group: 'communication' },
      { key: 'games', label: 'Playing games', minutes: 24.0, slots: 2, group: 'leisure' },
      { key: 'relax', label: 'Relaxing and thinking', minutes: 21.0, slots: 2, group: 'leisure' },
      { key: 'sport', label: 'Sports and exercise', minutes: 20.4, slots: 2, group: 'leisure' },
      { key: 'computer', label: 'Computer time for fun', minutes: 13.2, slots: 1, group: 'leisure' },
      { key: 'leisure', label: 'Other leisure', minutes: 39.6, slots: 4, group: 'leisure' },
      { key: 'other', label: 'Everything else', minutes: 16.2, slots: 2, group: 'other' }
    ],
    order: ['sleep', 'care', 'work', 'school', 'laundry', 'eat', 'chores', 'shop', 'family', 'helping', 'civic', 'calls', 'other', 'admin', 'tv', 'social', 'games', 'relax', 'sport', 'computer', 'leisure'],
    laundryKey: 'laundry',
    adminKey: 'admin',
    adminLabel: 'Bills and household admin',
    adminNote: 'The survey logs doing your own taxes here, with paying bills and budgeting. It can\'t split taxes out. The money part is about 2 minutes a day.',
    socialKey: 'social',
    socialNote: 'Same survey: about 47 minutes a day in 2003, about 35 in 2025.',
    source: 'American Time Use Survey 2025, US Bureau of Labor Statistics',
    url: 'https://www.bls.gov/tus/tables/a1-2025.pdf'
  },

  /* plan/data/oscars-2023.csv: 95th Academy Awards, 11 nominations, 7 wins, in Wikipedia's ceremony order. */
  oscars: [
    { cat: 'Best Picture', short: 'Picture', who: 'Daniel Kwan, Daniel Scheinert and Jonathan Wang', won: true },
    { cat: 'Best Director', short: 'Director', who: 'Daniel Kwan and Daniel Scheinert', won: true },
    { cat: 'Best Actress', short: 'Actress', who: 'Michelle Yeoh', won: true },
    { cat: 'Best Supporting Actor', short: 'Supp. actor', who: 'Ke Huy Quan', won: true },
    { cat: 'Best Supporting Actress', short: 'Supp. actress', who: 'Jamie Lee Curtis', won: true },
    { cat: 'Best Supporting Actress', short: 'Supp. actress', who: 'Stephanie Hsu', won: false },
    { cat: 'Best Original Screenplay', short: 'Screenplay', who: 'Daniel Kwan and Daniel Scheinert', won: true },
    { cat: 'Best Film Editing', short: 'Editing', who: 'Paul Rogers', won: true },
    { cat: 'Best Original Score', short: 'Score', who: 'Son Lux', won: false },
    { cat: 'Best Original Song', short: 'Song', who: '"This Is a Life" (Ryan Lott, David Byrne and Mitski)', won: false },
    { cat: 'Best Costume Design', short: 'Costume', who: 'Shirley Kurata', won: false }
  ],

  /* Real-world stats (PLAN decision 0.6). One study each. Scenes treat null as "leave the layer out". */
  real: {
    /* plan/data/gallup-loneliness-us.csv, latest wave (2024-08: Aug 27 to Sep 4 2024, n=6,289). */
    loneliness: {
      pct: 20, year: 2024,
      label: 'US adults who felt lonely a lot of the day yesterday',
      source: 'Gallup, August 2024',
      url: 'https://news.gallup.com/poll/651881/loneliness-america-rising-particularly-young-people.aspx'
    },
    /* plan/data/gallup-helped-stranger-2006-2024.csv: global, not US. */
    kindness: {
      then: { pct: 41, year: 2006 }, now: { pct: 56, year: 2024 },
      label: 'Adults worldwide who helped a stranger in the past month',
      source: 'Gallup World Poll',
      url: 'https://news.gallup.com/poll/657200/global-generosity-world-felt-less-charitable-2024.aspx'
    }
  }
};
