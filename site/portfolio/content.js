/*
 * EVERYTHING YOU NEED TO EDIT IS IN THIS FILE.
 *
 * Anything in [square brackets] is a placeholder. It shows greyed out on the
 * site and never becomes a link, so you can see what is left to fill in.
 * Replace the whole thing, brackets included.
 *
 * Lists (records, dates, links...) can have as many or as few entries as you
 * like: copy a { ... } block to add one, delete a block to remove one.
 *
 * Also change the name in the <title> and <meta> lines at the top of
 * index.html. Search engines and link previews read those, not this file.
 */
window.PORTFOLIO = {
  name: "Zion Ortiz",
  role: "Jazz Musician", // start poster only, above the instruments; "" hides it
  tagline: "Bass, Saxophone, Piano",

  // The photo on the opening poster. Put a portrait-shaped image in the
  // portfolio folder and write its name here, like "portfolio/me.jpg".
  // headshotFocus picks what stays in frame: "50% 0%" is the top of the
  // photo, "50% 50%" the middle. Photos are shown in black and white.
  headshot: "portfolio/jazz-headshot.jpg",
  headshotFocus: "58% 50%",

  about: {
    heading: "About",
    lead: "[One sentence on who you are and how you play.]",
    paragraphs: [
      "[Where you come from musically: who you studied with, which rooms you came up in, what you were listening to.]",
      "[What you are doing now: your band, your residency, the project you want people to ask about.]"
    ],
    listHeading: "The band",
    list: [
      { name: "[Player name]", role: "[Piano]" },
      { name: "[Player name]", role: "[Drums]" },
      { name: "[Player name]", role: "[Tenor sax]" }
    ]
  },

  listen: {
    heading: "Listen",
    // audio: put an mp3 in portfolio/audio/ and write "portfolio/audio/file.mp3"
    //        to get a play button. The street scene goes quiet while it plays.
    // link:  a Bandcamp / Spotify / Apple Music address.
    // Leave either one as "" to hide it.
    records: [
      { title: "[Album title]", detail: "[Year, label]", note: "[Who plays on it]", audio: "", link: "", linkText: "Full album" },
      { title: "[Live recording]", detail: "[Year, venue]", note: "[Who plays on it]", audio: "", link: "", linkText: "Watch" },
      { title: "[As a sideman]", detail: "[Year, bandleader]", note: "[Your part in it]", audio: "", link: "", linkText: "Full album" }
    ]
  },

  dates: {
    heading: "Dates",
    empty: "No dates on the books right now.", // shown when shows is empty: []
    shows: [
      { date: "[Date]", venue: "[Venue]", place: "[City]", time: "[Set times]", link: "" },
      { date: "[Date]", venue: "[Venue]", place: "[City]", time: "[Set times]", link: "" },
      { date: "[Date]", venue: "[Venue]", place: "[City]", time: "[Set times]", link: "" }
    ]
  },

  contact: {
    heading: "Contact",
    intro: "[What you take on: clubs, festivals, sessions, weddings, lessons.]",
    email: "[you@example.com]",
    links: [
      { text: "[Instagram]", link: "" },
      { text: "[Bandcamp]", link: "" },
      { text: "[YouTube]", link: "" }
    ]
  }
};
