/* ALL SITE TEXT LIVES HERE. Edit this file; the website and the PDF both read it.
   Anything with sample: true, or in [square brackets], is a stand-in to replace. */
window.CONTENT = {
  person: {
    name: "Behnam",               // the hero lettering is drawn for these six letters
    role: "[Your role, e.g. Product designer]",
    city: "[City]",
    intro: "I design interfaces, then make them work. Don’t just look at the projects below, try them.",
    pdfIntro: "I design interfaces, then make them work. The working versions are on the website.",
    about: [
      "[Two or three sentences about how you got here and the kind of problems you like.]",
      "[One sentence about what you are looking for next.]"
    ],
    email: "", dribbble: "", behance: "", linkedin: ""   // full links; empty ones stay hidden
  },
  experience: [
    { when: "[Year – now]", what: "[Role]", where: "[Company]" },
    { when: "[Year – year]", what: "[Role]", where: "[Company]" },
    { when: "[Year – year]", what: "[Degree or course]", where: "[School]" }
  ],
  /* Dribbble shots for the playground, e.g. { src: "media/shot-1.jpg", alt: "..." }.
     While this is empty the playground uses lettering instead. */
  shots: [],
  /* kind: "prototype" (proto: a name from js/prototypes.js)
           "video"     (src: "media/film.mp4", poster: "media/film.jpg")
           "embed"     (src: a Figma or other prototype embed link) */
  projects: [
    {
      slug: "night-bus", title: "Night Bus", sample: true, kind: "prototype", proto: "bus",
      color: "#1d1b4b", summary: "A bus app that tells you what to do next, not where every bus is.",
      hint: "Drag the time bar to ride the bus home.",
      facts: { Role: "[Your role]", Year: "[Year]", Team: "[Who you worked with]" },
      problem: "Late at night, people do not want a timetable. They want to know if they can finish their drink. This sample shows how a case study can answer one question at a time.",
      decisions: [
        { title: "Say when to leave", text: "The first screen gives one number: minutes until you need to stand up. The walk to the stop is already counted.", state: { t: 0.08 } },
        { title: "Change the verb, keep the layout", text: "When it is time to go, only the words and the marker change. Nobody has to learn a second screen on a dark street.", state: { t: 0.32 } },
        { title: "Let people stop checking", text: "On board, the app counts stops and promises a warning, so the phone can go back in a pocket.", state: { t: 0.62 } },
        { title: "Warn one stop early", text: "The screen turns bright at the stop before yours. You notice it from the corner of your eye.", state: { t: 0.9 } }
      ],
      outcome: "[What changed after launch: a number, a quote, or what you learned.]"
    },
    {
      slug: "loaf", title: "Loaf", sample: true, kind: "prototype", proto: "loaf",
      color: "#c8d96f", summary: "A bread timer that starts from your kitchen’s temperature.",
      hint: "Turn the dial. Warm dough rises faster.",
      facts: { Role: "[Your role]", Year: "[Year]", Team: "[Who you worked with]" },
      problem: "Recipes say “leave it for four hours”, but dough follows temperature, not the clock. This sample shows a project built around a single control.",
      decisions: [
        { title: "One dial, one answer", text: "You set the only thing you can measure, the room. The app gives back the only thing you need, a time.", state: { temp: 21, fridge: false } },
        { title: "Show the dough, not a progress bar", text: "The loaf swells as the room warms up, so the link between heat and speed is visible before it is explained.", state: { temp: 29, fridge: false } },
        { title: "Make the fridge a way out", text: "Plans change. One switch slows everything down and moves the bake to tomorrow.", state: { temp: 24, fridge: true } }
      ],
      outcome: "[What changed after launch: a number, a quote, or what you learned.]"
    },
    {
      slug: "even", title: "Even", sample: true, kind: "prototype", proto: "even",
      color: "#ff8f6b", summary: "Split a dinner bill by tapping what you ate.",
      hint: "Pick a person, then tap their dishes.",
      facts: { Role: "[Your role]", Year: "[Year]", Team: "[Who you worked with]" },
      problem: "Splitting equally is quick and unfair. Splitting exactly is fair and slow. This sample shows a flow where the detail is in the interaction.",
      decisions: [
        { title: "Start with the receipt", text: "The bill already looks like a list, so the list is the interface. There is no separate form.", state: { active: 0, shares: [[], [], [], []] } },
        { title: "People are colours", text: "Pick a person and tap what they ate. Each dish carries the colours of whoever shared it.", state: { active: 1, shares: [[0], [1], [], []] } },
        { title: "Sharing needs no maths", text: "Tap a dish for a second person and it divides itself. The totals always add up to the bill.", state: { active: 2, shares: [[0], [1], [2], [0, 1, 2]] } }
      ],
      outcome: "[What changed after launch: a number, a quote, or what you learned.]"
    },
    {
      slug: "film", title: "Your film", sample: true, kind: "video", src: "", poster: "",
      color: "#8fd0c4", summary: "A place for a project that is better watched than used.",
      hint: "Add an MP4 to the media folder and name it in content.js.",
      facts: { Role: "[Your role]", Year: "[Year]", Team: "[Who you worked with]" },
      problem: "[What was the situation, and why did it matter?]",
      decisions: [
        { title: "[First decision]", text: "[What you chose, what you turned down, and why. Add at: 12 to jump the video to second 12.]", state: { at: 0 } },
        { title: "[Second decision]", text: "[Same again. Three or four decisions are plenty.]", state: { at: 0 } }
      ],
      outcome: "[What changed after launch: a number, a quote, or what you learned.]"
    }
  ]
};
