/**
 * The long version of each project, for its own page at /projects/<id>.
 * Written from each repository's README and code. When an app changes, change
 * it here too: these pages are what people find in search.
 */
export type Writeup = {
  /** Page title in search results. Aim for under 60 characters with the name added. */
  title: string;
  /** Search snippet. Aim for 150 characters or fewer. */
  summary: string;
  screenshot: string;
  sections: { heading: string; body: string[] }[];
};

export const writeups: Record<string, Writeup> = {
  pitik: {
    title: "Pitik: digital camera and photobooth in the browser",
    summary: "Pitik is a nostalgic digital camera and photobooth that runs in the browser. 37 looks, printable strips, and photos that stay on your device.",
    screenshot: "Pitik's home screen, a wall of coloured tiles that spells the name, with tiles to start a roll and open the photobooth",
    sections: [
      { heading: "What you can do with it", body: [
        "Open it and the camera is already running. Turn the dial to pick a camera, each with its own look, and press the shutter. There is no confirmation screen and no account to make.",
        "Hold the shutter and the burst is kept with the photo as a looping clip. Double exposure puts two presses on one frame. Most film looks add light leaks, dust and scratches, different in every photo.",
        "The photobooth has ten strip layouts. It counts you in, fires on its own until the strip is full, then lets you choose the paper, caption and date before you save it. You can retake one shot, or print two copies on a 4x6 sheet. It also records the session as a short clip with sound, which plays inside the strip's own frames.",
        "In party mode it stands on a table. Each group taps once, and the booth saves their strip and gets ready for the next one.",
        "A roll keeps one evening's photos together. A disposable roll has a fixed number of shots and hides them until it develops. Any roll can be made into a poster or saved all at once, and you can write a note on the back of a photo.",
      ] },
      { heading: "How the filters work", body: [
        "A filter in Pitik is data, not code: a plain object of settings such as temperature, grain and fade. Three renderers read the same object. The live preview uses the graphics card on every frame, clips are coloured frame by frame as they are made, and the saved photo is processed pixel by pixel at full resolution.",
        "The colour steps are baked into three 256-entry lookup tables before the pixel loop starts, which keeps exporting a 12-megapixel photo fast. A test checks that each of the 37 presets looks visibly different from the unfiltered photo.",
      ] },
      { heading: "Where the photos live", body: [
        "On the device, in IndexedDB. Signing in is optional, and only then does Supabase keep a copy or let friends add to a shared roll. Pitik installs like an app and works offline.",
      ] },
    ],
  },
  "frag-avenue": {
    title: "Frag Avenue: a wear log for fragrance people",
    summary: "Frag Avenue is a fragrance wear log. Log what you spray, check how long it lasts, share it with followers, and see your streaks and stats.",
    screenshot: "Frag Avenue's sign-in page, with a drawn glass bottle in front of the name",
    sections: [
      { heading: "What you can do with it", body: [
        "Log a scent from your wardrobe with the sprays, occasion, mood and the day's weather. Check-ins open two, four and eight hours later to record how it is holding up.",
        "The feed shows wears from people you follow, and a card suggests a bottle you own but haven't worn lately. Clubs run two shared challenges with live leaderboards.",
        "Stats cover streaks, most-worn scents, bottles left untouched for a month, and how long scents last in cool, mild and hot weather.",
      ] },
      { heading: "Privacy by query", body: [
        "Every wear is visible to only you, your followers or everyone. All reads of someone else's wear go through one shared set of visibility filters on the server, so a leaderboard can't count a wear you aren't allowed to see.",
        "The service worker never caches a signed-in response, so nothing personal is left behind for the next person on a shared phone.",
      ] },
      { heading: "How it is built", body: [
        "One Next.js app split into modules, with PostgreSQL through Prisma. There is no Redis and there are no microservices. Vitest covers the logic, Playwright runs the main flows in a real browser, and GitHub Actions runs both.",
      ] },
    ],
  },
  "komyut-ta-bai": {
    title: "Komyut ta Bai: a Metro Cebu commute planner",
    summary: "Komyut ta Bai is a public transport planner for Metro Cebu that adjusts routes to floods, delays and full jeepneys reported by commuters.",
    screenshot: "Komyut ta Bai's plan for a Cebu BRT trip from IT Park to SM Seaside, with the time, fare and route map",
    sections: [
      { heading: "The problem", body: [
        "Jeepneys in Cebu run without published timetables, and conditions change by the hour. A street floods, a jeepney fills up, a trip takes twice as long. Commuters know, but a trip planner doesn't.",
      ] },
      { heading: "How reports change a route", body: [
        "Commuters can report delays, flooding, full vehicles and road problems. One report isn't enough: it stays pending until enough independent evidence agrees. Its weight depends on how reliable the reporter has been and how old it is.",
        "Once verified, it affects the plan in proportion to its confidence. A road is closed to routing only at the highest threshold.",
        "The planner runs a time-dependent version of Dijkstra's algorithm over a graph of stops, and shows the fastest trip, the fewest transfers and the lowest fare side by side.",
      ] },
      { heading: "What riders share", body: [
        "All five sharing switches start off. Travel times are worked out on the phone, and raw location points never leave it. The consent text is in English and Cebuano, and anyone can download or delete their data.",
      ] },
      { heading: "Where it stands", body: [
        "This is the software for a thesis project at UP Cebu, and still a pilot. It plans trips on two services so far, Cebu BRT and MyBus, using their published stops and fares. Some stop positions and trip times are estimates I still have to confirm, and jeepney routes are still to be added.",
      ] },
    ],
  },
  irregskolar: {
    title: "IrregSkolar: subject planner for irregular UP students",
    summary: "IrregSkolar helps irregular UP students track passed subjects, see what they can take next, and plan the terms left. Includes UP Cebu BSCS.",
    screenshot: "IrregSkolar's checklist for BS Computer Science, with passed subjects filled in and the ones you can take next outlined",
    sections: [
      { heading: "What you can do with it", body: [
        "Tap the subjects you have passed and the ones you can take next get an outline. On a wide screen, point at a subject to draw lines to everything it needs and opens. The list for next term puts the subjects holding up the most others first, and can fill your load up to your unit limit.",
        "The plan lays out every remaining term. Ask what happens if you fail a subject and it shows which ones move, and whether you would need extra terms.",
        "There are calculators for your GWA, the average you need to reach a target, and the grade you need on the rest of a subject to pass it.",
      ] },
      { heading: "Which programs it covers", body: [
        "It comes with UP Cebu's BS Computer Science curriculum from 2018. Other programs can be added by importing the study-plan PDF, which pdf.js reads in the browser. You check every subject before it is saved.",
      ] },
      { heading: "How it is built", body: [
        "A React app with no backend. Marks, grades and imported study plans are kept in the browser's local storage, and nothing you enter is sent to a server. Devices don't sync, so you move your data with a backup file.",
        "It installs like an app and works offline, including the PDF import. When there is a new version it asks before updating, so the page never reloads while you are in the middle of something.",
        "It is a personal planning tool, not an official UP system. Check your subjects with your adviser before you enrol.",
      ] },
    ],
  },
  iskoarena: {
    title: "IskoArena: live scores for UP Cebu intramurals",
    summary: "IskoArena is the live scores, standings and media hub for UP Cebu's IskoLaro 2026 intramurals: 24 sports, 4 colleges and 230+ student-athletes.",
    screenshot: "IskoArena's landing page for UP Cebu IskoLaro 2026, with a basketball player behind the name",
    sections: [
      { heading: "What it does", body: [
        "Visitors follow today's matches, the standings, the race between the four colleges, and photos from the games. Admins create matches, enter scores and manage player rosters from a dashboard styled like a sports broadcast.",
      ] },
      { heading: "Standings nobody has to type", body: [
        "Each sport and category is an event. The colleges in it are ranked by win percentage from finished matches, and earn 20, 15, 10 or 5 season points for their place.",
        "The leaderboard and the public page share that one calculation, so they always agree.",
      ] },
      { heading: "My part", body: [
        "IskoArena was built by a team of five. I owned the media page: a social feed where admins post photos and reels, and everyone can like and comment in real time. I also worked on the leaderboard, player profiles and match management.",
      ] },
    ],
  },
  "san-bidet-cebu": {
    title: "San Bidet Cebu: find a toilet with a bidet in Cebu",
    summary: "San Bidet Cebu is a community map of toilets with a bidet in Cebu. Filter by open now, free or step-free, and get walking directions.",
    screenshot: "A tiled comfort-room wall on this site, half washed, with new San Bidet Cebu reports showing through the dirt",
    sections: [
      { heading: "What you can do with it", body: [
        "Browse the map or list without an account. Filter by open now, free, step-free or no purchase needed, and by type: spray hose, bidet seat or tabo. Then find the nearest one and get walking directions.",
        "Sign in to add a bidet or rate one on cleanliness, water pressure, ease of access and privacy.",
      ] },
      { heading: "Keeping the map trustworthy", body: [
        "A moderator approves each new bidet before it goes live, and can send one back with a reason. The form and the queue both point out likely duplicates nearby, and the database rejects any point outside Cebu province.",
        "Visitors can confirm that a bidet is there and works, or report a problem.",
      ] },
      { heading: "How it is built", body: [
        "One Flutter codebase ships as a web app and an Android app, with Supabase behind it. PostGIS finds nearby bidets. A layer shades a five-minute walk around each one, which shows where the map still has gaps, and the data exports to GeoJSON, KML and CSV for mapping tools.",
      ] },
    ],
  },
};
