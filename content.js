/**
 * content.js — Single source of truth for all words, captions, languages,
 * media paths, audio paths, and timings.
 * Edit this file freely without touching any application code.
 */

export const SITE_CONTENT = {
  meta: {
    title: "For Sakshi",
    recipientName: "Sakshi",
    preloaderText: "Quiet morning in Landour",
    // Set to false before sending the final link to Sakshi
    showTestUploader: true,
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 0: OPENING
  // ---------------------------------------------------------------------------
  opening: {
    line: "Sakshi, this one is for you.",
    buttonLabel: "Begin",
  },

  // ---------------------------------------------------------------------------
  // BELGIAN CHOCOLATE CAKE & CANDLES
  // ---------------------------------------------------------------------------
  cake: {
    media: "/assets/media/belgian-cake.jpg",
    prompt: "Make a wish, Sakshi.",
    buttonLabel: "Blow out the candles",
    celebratedLine: "Happy Birthday, Sakshi.",
    relightLabel: "Relight candles",
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 1: HAPPY BIRTHDAY IN MANY LANGUAGES
  // English & Hindi first, followed by South Indian, Indian & global scripts.
  // ---------------------------------------------------------------------------
  chapter1: {
    backdrop: "/assets/media/blossom-soft.jpg",
    backdropAlt: "Soft-focus pale blush flowers",
    stepDurationMs: 2200,
    languages: [
      { lang: "English", code: "en", text: "Happy Birthday", dir: "ltr", font: "serif" },
      { lang: "Hindi", code: "hi", text: "जन्मदिन की शुभकामनाएँ", dir: "ltr", font: "devanagari" },
      { lang: "Telugu", code: "te", text: "పుట్టినరోజు శుభాకాంక్షలు", dir: "ltr", font: "telugu" },
      { lang: "Tamil", code: "ta", text: "பிறந்தநாள் வாழ்த்துக்கள்", dir: "ltr", font: "tamil" },
      { lang: "Kannada", code: "kn", text: "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು", dir: "ltr", font: "kannada" },
      { lang: "Malayalam", code: "ml", text: "ജന്മദിനാശംസകൾ", dir: "ltr", font: "malayalam" },
      { lang: "Bengali", code: "bn", text: "শুভ জন্মদিন", dir: "ltr", font: "bengali" },
      { lang: "Urdu", code: "ur", text: "سالگرہ مبارک", dir: "rtl", font: "urdu" },
      { lang: "Spanish", code: "es", text: "Feliz Cumpleaños", dir: "ltr", font: "serif" },
      { lang: "French", code: "fr", text: "Joyeux Anniversaire", dir: "ltr", font: "serif" },
      { lang: "Japanese", code: "ja", text: "お誕生日おめでとう", dir: "ltr", font: "japanese" },
      { lang: "Korean", code: "ko", text: "생일 축하해", dir: "ltr", font: "korean" },
      { lang: "Arabic", code: "ar", text: "عيد ميلاد سعيد", dir: "rtl", font: "arabic" },
      { lang: "Chinese", code: "zh", text: "生日快乐", dir: "ltr", font: "chinese" },
      { lang: "Russian", code: "ru", text: "С днём рождения", dir: "ltr", font: "cyrillic" },
      { lang: "German", code: "de", text: "Alles Gute zum Geburtstag", dir: "ltr", font: "serif" },
      { lang: "Italian", code: "it", text: "Buon Compleanno", dir: "ltr", font: "serif" },
      { lang: "Swahili", code: "sw", text: "Heri ya Siku ya Kuzaliwa", dir: "ltr", font: "serif" },
      { lang: "Marathi", code: "mr", text: "वाढदिवसाच्या हार्दिक शुभेच्छा", dir: "ltr", font: "devanagari" },
      { lang: "Portuguese", code: "pt", text: "Feliz Aniversário", dir: "ltr", font: "serif" },
      { lang: "Greek", code: "el", text: "Χρόνια πολλά", dir: "ltr", font: "cyrillic" },
      { lang: "Turkish", code: "tr", text: "Doğum Günün Kutlu Olsun", dir: "ltr", font: "serif" },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 2: THE VERSE (SONG SLOT)
  // Paste your 4 lines from your note below. If all lines remain empty,
  // or if showVerse is false, this chapter is skipped cleanly.
  // ---------------------------------------------------------------------------
  chapter2: {
    showVerse: true,
    songTitle: "Dil Se Dil...", // Fill exact song title here
    artist: "",                 // Fill artist name here
    backdrop: "/assets/media/dusk-mountain.jpg",
    backdropAlt: "Dusk settling over quiet mountain ridges",
    lines: [
      { text: "", mood: "flowers-turn" },      // [VERSE_LINE_1: paste from your note]
      { text: "", mood: "moonlight-dim" },     // [VERSE_LINE_2: paste from your note]
      { text: "", mood: "lullaby-pulse" },     // [VERSE_LINE_3: paste from your note]
      { text: "", mood: "moonlight-bloom" },   // [VERSE_LINE_4: paste from your note]
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 3: LANDOUR (SEVEN BEATS, EXACT WORDS)
  // Emojis stripped per brief; every Hinglish word preserved verbatim.
  // ---------------------------------------------------------------------------
  chapter3: {
    beats: [
      {
        id: "a-arrival",
        media: "/assets/media/landour-mist.jpg",
        video: "/assets/media/landour-mist.mp4",
        alt: "Misty deodar hills and winding road in Landour after drizzle",
        captions: [
          "hope u r aware of landour and its peak beauty , which can somehow make your worst day into the best and calmest one after a drizzle!",
        ],
      },
      {
        id: "b-valley",
        media: "/assets/media/landour-valley.jpg",
        secondaryMedia: [
          { src: "/assets/media/valley-rabbit.jpg", alt: "Wild rabbit in morning grass" },
          { src: "/assets/media/valley-bird.jpg", alt: "Mountain bird resting on a branch" },
          { src: "/assets/media/valley-blossom.jpg", alt: "Blooming cherry tree in mountain mist" },
          { src: "/assets/media/valley-cow.jpg", alt: "Calm cow grazing on a misty hillside" },
        ],
        alt: "Blooming blossom tree and gentle valley life in mountain mist",
        captions: [
          "Yooo the atmosphere and the fresh air , the animals all around ( from the rabbits to the birds chirping to the bloomberg tree and the cows )",
        ],
      },
      {
        id: "c-chai",
        media: "/assets/media/landour-chai.jpg",
        sareeDetailMedia: "/assets/media/pink-silk-breeze.jpg",
        alt: "Warm steaming cup of chai in morning mist with pale pink fabric edge",
        captions: [
          "and you in a pink saree or whatsoever is your fav one I toh sita ramam fan so it's all her light pink attire I can imagine u in , preety you open hair and out of suddenly while u enjoying the cup of tea ( the smell of tea plus air )",
        ],
      },
      {
        id: "d-waiting-rain",
        media: "/assets/media/landour-waterfall.jpg",
        video: "/assets/media/landour-waterfall.mp4",
        alt: "Distant mountain waterfall under gathering monsoon clouds",
        cueTitle: "Barso Re Megha",
        captions: [
          "and now suddenly barso rey megha running in bgm music u waiting for rain , just beside you can hear the voice of a waterfall and the lowkey mountains are what setting the beauty to the nextttt lvl !",
        ],
      },
      {
        id: "e-rain-dance",
        media: "/assets/media/landour-rain.jpg",
        video: "/assets/media/landour-rain.mp4",
        alt: "Slow rain droplets falling across green leaves in the hills",
        captions: [
          "Suddenly indra dev n meri sunli and its barish all around and u forget everything around just seeing the nature view and animals enjoying u also stared dancing like aishwarya and lowkey me staring or niharna and dedicating a lines for your hairs and eyes !Yo the word limit reached here in the msg !! So dedaticting the verse here",
          "Or you can hear the song in my NOTE ( aaoge jab tum ) a proper vibe",
        ],
        // [SONG LINE A: two lines about her eyes, from the song; paste from your note]
        songLineA: [
          "",
          "",
        ],
        // [SONG LINE B: the line about the rain falling "jhoom jhoom ke"; placed between dance and peacock]
        songLineB: "",
      },
      {
        id: "f-peacock",
        media: "/assets/media/landour-peacock.jpg",
        alt: "Real peacock fanning its feathers in gentle rain",
        captions: [
          "(Seeing u dance like that with that joy peacock will start dancing near youuu and you know that will be the 8th wonder )",
        ],
      },
      {
        id: "g-snowfall",
        rainMedia: "/assets/media/landour-rain.jpg",
        snowMedia: "/assets/media/landour-snow.jpg",
        alt: "First quiet snowfall settling over misty mountain pines",
        captions: [
          "even the indra dev will continuously pouring the rain and at last with all respect snow will be poured snow fall starts , all the animals including me will be amazed by that and farmers toh will be thanking you that apki wjeh se fasal shi hogyi",
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 4: GALLERY ("Sakshi, as she is")
  // Add more photos to /assets/photos and list them here.
  // Layouts supported: "full-bleed", "inset", "pair-left", "pair-right"
  // ---------------------------------------------------------------------------
  chapter4: {
    heading: "Sakshi, as she is",
    photos: [
      {
        src: "/assets/photos/bh.jpg",
        alt: "Sakshi smiling softly while holding a red rose and baby's breath",
        layout: "full-bleed",
        // REPLACE ME: user-supplied Hinglish caption
        caption: "ek phool aur usse bhi pyari muskaan",
        useForReveal: true,
      },
      {
        src: "/assets/photos/bl.jpg",
        alt: "Sakshi smiling in a cafe with open hair and a takeaway cup",
        layout: "inset",
        // REPLACE ME: user-supplied Hinglish caption
        caption: "coffee ke saath thodi si masti aur open hair",
        useForReveal: false,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 5: THE TEARS (FOR NATURE'S SAKE)
  // Exact Hinglish words preserved verbatim.
  // ---------------------------------------------------------------------------
  chapter5: {
    media: "/assets/media/calm-river.jpg",
    alt: "Still mountain river reflecting soft overcast light",
    beats: [
      {
        id: "nature-happy",
        mood: "calm",
        text: "Tu khush rha kr tbhi pura nature animals aur surroundings khush rhenge , ek tazzgi rahegi hawa m wrna delhi jese haal hojayenge !",
      },
      {
        id: "river-smile",
        mood: "brighten",
        text: "River ke pani m alg mithas hoti jb tu hasti",
      },
      {
        id: "tear-diamond",
        mood: "glint",
        text: "aur river k pass tere udaas pan m gira hua ek aashu ka kaan bhi diamond saman hota ! Ma gagan apni putri k aashu bilkul nhi dekh skti aur selab ( tsunami ) le aati h",
      },
      {
        id: "think-of-nature",
        mood: "humour",
        text: "Toh malik ap khudkeliye dukhi rho chalega lekin todha nature k bare m socho , apke ek aasu se pura jagat k L lg jate !",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 6: THE REVEAL (FINALE)
  // Portrait built strictly from whole typeset words of Sakshi, Happy Birthday,
  // and prose excerpts from LANDOUR & TEARS (never song lyrics).
  // ---------------------------------------------------------------------------
  chapter6: {
    referencePhoto: "/assets/photos/bh.jpg",
    finalHeading: "Happy Birthday, Sakshi",
    closingLine: "Stay this cute, keep dancing, keep inspiring. From your biggest fan.",
    replayLabel: "Watch again",
    timings: {
      cloudDriftSec: 2.0,
      settleEndSec: 9.0,
      holdEndSec: 11.0,
      dissolveEndSec: 14.0,
      totalSec: 15.0,
    },
    // Whole words & short phrases used to paint the portrait luminance map
    portraitPhrases: [
      "Sakshi",
      "Happy Birthday",
      "పుట్టినరోజు శుభాకాంక్షలు",
      "பிறந்தநாள் வாழ்த்துக்கள்",
      "ಹುಟ್ಟುಹಬ್ಬದ ಶುಭಾಶಯಗಳು",
      "ജന്മദിനാശംസകൾ",
      "जन्मदिन की शुभकामनाएँ",
      "Landour",
      "calmest one after a drizzle",
      "light pink attire",
      "open hair",
      "smell of tea plus air",
      "dancing like aishwarya",
      "8th wonder",
      "snow fall starts",
      "Tu khush rha kr",
      "nature animals aur surroundings",
      "River ke pani m alg mithas",
      "diamond saman",
      "ek tazzgi rahegi hawa m",
    ],
  },

  // ---------------------------------------------------------------------------
  // AUDIO TRACKS & AMBIENCE
  // Supply your audio files in /assets/audio/ and update filenames here.
  // Only the first track (aaogeJabTum) is preloaded; others stream on demand.
  // ---------------------------------------------------------------------------
  audio: {
    tracks: {
      chapter1Prelude: {
        src: "/assets/audio/chapter1-prelude.mp3",
        label: "Gymnopédie No. 1 — Morning Prelude",
        preload: true,
      },
      aaogeJabTum: {
        src: "/assets/audio/aaoge-jab-tum.mp3",
        label: "Aaoge Jab Tum",
        preload: false,
      },
      barsoReMegha: {
        src: "/assets/audio/barso-re-megha.mp3",
        label: "Barso Re Megha",
        preload: false,
      },
      dreamGirl: {
        src: "/assets/audio/dream-girl.mp3",
        label: "Dream Girl (Kisi Shayar Ki Ghazal)",
        preload: false,
        // Approximate phrase/beat target (seconds) where the photo dissolve peaks
        dissolveCueSec: 11.0,
      },
    },
    ambient: {
      birdsong: { src: "/assets/audio/ambient-birdsong.mp3", baseVolume: 0.14 },
      waterfall: { src: "/assets/audio/ambient-waterfall.mp3", baseVolume: 0.16 },
      rain: { src: "/assets/audio/ambient-rain.mp3", baseVolume: 0.24 },
      wind: { src: "/assets/audio/ambient-wind.mp3", baseVolume: 0.12 },
    },
  },
};
