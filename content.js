/* ALL SITE TEXT LIVES HERE. The website and the PDF both read this file.
   Empty strings and missing fields are simply not shown. */
window.CONTENT = {
  person: {
    name: "Behnam",                // the hero lettering is drawn for these six letters
    fullName: "Behnam Ramezani",
    role: "Product designer",
    city: "Magdeburg, Germany",
    intro: "I’m a product designer in Magdeburg. I design interfaces and I build them, so don’t just look at the projects below, try them.",
    pdfIntro: "I design interfaces and I build them. The working versions are on the website.",
    about: [
      "I have more than three years of experience designing and developing apps and websites, and a background in graphic design, programming and content creation.",
      "I’m studying for a master’s in Interaction Design at Hochschule Magdeburg-Stendal. Away from the screen I like photography, art and making things by hand."
    ],
    photo: "media/behnam.jpg",
    email: "",                     // add one to show it on the site and in the PDF
    dribbble: "https://dribbble.com/Behnamrmz",
    behance: "https://www.behance.net/behnamrmz",
    linkedin: "https://www.linkedin.com/in/behnamrmz/"
  },
  experience: [
    { when: "Now", what: "Master’s, Interaction Design", where: "Hochschule Magdeburg-Stendal" },
    { when: "2022 – 2025", what: "UX/UI designer and web developer", where: "Abzaryar shop, Tehran. Redesigned and built a responsive online shop; over 80% task success in usability tests." },
    { when: "2023 – 2024", what: "Product designer, freelance", where: "Research, prototyping, UI design and Webflow development." },
    { when: "2020 – 2022", what: "Software Engineering", where: "Islamic Azad University, Tehran" },
    { when: "2018 – 2021", what: "Graphic designer and content creator", where: "Takrazm, Tehran" }
  ],
  extras: {
    Tools: "Figma, Framer, Webflow, Photoshop, Illustrator, Premiere, Unity, Cursor, Antigravity",
    Code: "HTML, CSS, JavaScript, Python, C++",
    Languages: "Persian (native), German (C1), English (B2)"
  },
  /* Playground pictures. Tapping one opens its link. */
  shots: [
    ["weather-watch", "Weather on your wrist", "25659955-Simple-weather-app-apple-watch"],
    ["airport-kiosk", "Smart kiosk for Berlin airport", "25803807-Airport-s-smart-kiosk-Berlin"],
    ["visit-iran", "Visit Iran, an XR experience", "26124375-Visit-Iran-XR-experience"],
    ["instagram-95", "Instagram on Windows 95", "15747202-Instagram-on-windows95"],
    ["ar-habits", "AR habit maker for Meta Quest", "25398873-AR-VR-Habit-maker-app-meta-quest"],
    ["shopping-watch", "Shopping checklist on a watch", "25702498-Shopping-experience-checklists"],
    ["meet-your-food", "Meet your food", "26124371-Meet-your-Food"],
    ["airbnb-spotify", "Airbnb in the style of Spotify", "15769077-Airbnb-with-Spotify-style"],
    ["language-watch", "Language learning on a watch", "25732856-Language-learning-with-apple-watch"],
    ["habit-watch", "Habit tracker on a watch", "25719197-Habit-making-tracker"]
  ].map(s => ({ src: `media/shots/${s[0]}.jpg`, alt: s[1], href: "https://dribbble.com/shots/" + s[2] })),
  /* kind: "prototype" (proto: a name from js/prototypes.js)
           "screens"   (screens: [{ src, alt }], wide: true for desktop)
           "video"     (src: "media/film.mp4", poster: "media/film.jpg")
           "embed"     (src: a Figma or other prototype embed link)
     dark: true gives light text on a dark color.
     outcome: what changed. Left out below until you write it. */
  projects: [
    {
      slug: "habit-land", title: "Habit Land", kind: "prototype", proto: "habits", color: "#f3a45b",
      summary: "A platform that helps people build good habits and break bad ones.",
      hint: "Start a session. Then try to win the challenge.",
      facts: { Work: "UX/UI design" },
      link: { label: "Full case study on Behance", href: "https://www.behance.net/gallery/243752181/UX-Case-Study-(Habit-Land)" },
      problem: "Good habits are hard to keep and bad ones are hard to break. Habit Land breaks them into short sessions, counts the days, and lets you do it together with other people.",
      decisions: [
        { title: "A habit is a 25 minute session", text: "Each habit has one button. Press Start and the session runs (it is sped up here).", state: { tab: "habits", done: 3 } },
        { title: "The ring fills, the streak grows", text: "Finish the last session of the day and the ring closes. The streak counts the days in a row.", state: { tab: "habits", done: 4 } },
        { title: "Challenges put you next to others", text: "Every session earns points on a shared leaderboard. One more session of watercolour and you pass the person above you.", state: { tab: "challenges", pts: 440 } }
      ]
    },
    {
      slug: "detris", title: "Detris", kind: "prototype", proto: "detris", color: "#5b2a86", dark: true,
      summary: "Tetris and German lessons in one game. The blocks are words.",
      hint: "Press Missions to play. Arrow keys work too.",
      facts: { Work: "Concept, UI design" },
      link: { label: "See the shot on Dribbble", href: "https://dribbble.com/shots/25451696-Detris-mix-of-tetris-and-german-learning-DE" },
      problem: "Learning vocabulary usually means flashcards. Detris hides the repetition inside a game people already know how to play.",
      decisions: [
        { title: "Two ways in", text: "Missions are for playing alone, Multiplayer is for playing against someone else.", state: { view: "menu" } },
        { title: "Words are the blocks", text: "Each falling piece is a German word. To place it you have to look at every letter. Fill a row to clear it.", state: { view: "game" } },
        { title: "Then a quick question", text: "Multiplayer adds a round of questions in German, with four answers to choose from.", state: { view: "quiz" } }
      ]
    },
    {
      slug: "construction", title: "Construction App", kind: "screens", color: "#8cc4ec",
      screens: [{ src: "media/work/construction-home.png", alt: "Home screen in Persian: last test result, next test date, and tiles for the concrete lab, regulations, standards and exams" }, { src: "media/work/construction-lab.png", alt: "Lab screen in Persian: live water pool temperature, humidity and room temperature" }],
      summary: "One app for construction companies, lab managers and their customers.",
      hint: "Tap the screen to switch. The second one scrolls.",
      facts: { Work: "UX/UI design", Interface: "Persian, right to left" },
      link: { label: "Full case study on Behance", href: "https://www.behance.net/gallery/244018019/Construction-App-Case-Study" },
      problem: "Construction companies, lab managers and customers had to work together on paper. This app moved all of those paper processes into one digital platform.",
      decisions: [
        { title: "Results come first", text: "The top of the home screen shows the last test result and the date of the next test, with a switch for reminders. The lab, regulations and standards sit below.", state: { i: 0 } },
        { title: "The lab, live", text: "Lab managers see the temperature of the water pool, the humidity and the room temperature. Green and red marks show which pools need attention.", state: { i: 1 } }
      ]
    },
    {
      slug: "otto", title: "Otto Website", kind: "screens", wide: true, color: "#c3d5cf",
      screens: [{ src: "media/work/otto.jpg", alt: "Redesigned Otto home page with a search bar, popular categories and rows of deals" }],
      summary: "A redesign concept for one of Germany’s best-known online shops.",
      hint: "Tap to move around the page.",
      facts: { Work: "UI redesign concept" },
      link: { label: "See the shot on Dribbble", href: "https://dribbble.com/shots/25827518-Online-Shop-redesign-Otto-website" },
      problem: "Otto is one of the most famous online shops in Germany and Europe. I found some problems in the experience that could be solved, and redrew the home page to solve them.",
      decisions: [
        { title: "The whole page", text: "Search on top, then popular categories, then products. Three layers, each with one job.", state: { z: [50, 50, 1] } },
        { title: "Search and categories together", text: "The search bar gets most of the width. The most used categories are one click away underneath it.", state: { z: [50, 0, 1.9] } },
        { title: "Deals you can compare", text: "The discount, the new price and the old price sit in the same place on every card.", state: { z: [20, 52, 2.1] } }
      ]
    },
    {
      slug: "accounting", title: "Accounting App", kind: "screens", color: "#8fd6bd",
      screens: [{ src: "media/work/accounting-home.png", alt: "Home screen in Persian: total capital, customers, profit and recent transactions" }, { src: "media/work/accounting-received.png", alt: "Payments received screen in Persian: daily, weekly, monthly and yearly filters above a list" }],
      summary: "Accounting and warehousing for a company’s sellers, without the manual entry.",
      hint: "Tap the screen to switch.",
      facts: { Work: "UX/UI design", Interface: "Persian, right to left" },
      link: { label: "Full case study on Behance", href: "https://www.behance.net/gallery/244431735/Accounting-and-Warehousing-App" },
      problem: "Sellers used to enter every piece of customer and transaction data by hand. Moving that into an app was challenging because there was so much data.",
      decisions: [
        { title: "The balance, then the details", text: "Total capital is the largest number on the home screen. Profit, customers and assets follow, and the latest transactions fill the rest.", state: { i: 0 } },
        { title: "Filter by time", text: "Payments received can be viewed by day, week, month or year. The large red button adds a new one.", state: { i: 1 } }
      ]
    }
  ]
};
