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
    showTestUploader: false,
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
  // CHAPTER 2: THE VERSE (DIL SE DIL)
  // Custom Hindi stanza over Sakshi's blush teddy & bouquet portrait.
  // ---------------------------------------------------------------------------
  chapter2: {
    showVerse: true,
    showAttribution: false,
    songTitle: "",
    artist: "",
    trackKey: "dilSeDil",
    backdrop: "/assets/photos/verse-sakshi.jpg",
    backdropAlt: "Sakshi smiling with a pink teddy bear and bouquet",
    lines: [
      { text: "वो ताज़गी है जिससे फूल भी जले", mood: "flowers-turn" },
      { text: "चमक से चाँद भी ढले", mood: "moonlight-dim" },
      { text: "है सादगी जैसे लोरी हो कोई", mood: "lullaby-pulse" },
      { text: "वो जैसे चाँदनी खिले", mood: "moonlight-bloom" },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 3: LANDOUR (SEVEN COHESIVE MORNING BEATS)
  // Rewritten for Sakshi's birthday — warm, calm, affectionate, no DM filler.
  // ---------------------------------------------------------------------------
  chapter3: {
    beats: [
      {
        id: "a-arrival",
        media: "/assets/media/landour-mist.jpg",
        video: "/assets/media/landour-mist.mp4",
        alt: "Misty deodar hills and winding road in Landour after drizzle",
        captions: [
          "Halki si baarish ke baad Landour ki woh thandi hawa... jahan sab kuch thoda tham sa jaata hai, aur din apne aap sabse khoobsurat lagne lagta hai.",
        ],
      },
      {
        id: "b-valley",
        media: "/assets/media/landour-valley.jpg",
        secondaryMedia: [
          { src: "/assets/media/valley-blossom.jpg", alt: "Blooming cherry blossom branch in mountain mist" },
          { src: "/assets/media/valley-bird.jpg", alt: "Mountain bird resting gently in the pines" },
        ],
        alt: "Blooming blossom tree and gentle valley life in mountain mist",
        captions: [
          "Chidiya ki awaaz, pahadon ki taazgi, aur pedon par khile phool... bilkul waise hi shant aur pyare, jaise tumhara hona.",
        ],
      },
      {
        id: "c-chai",
        media: "/assets/media/landour-chai.jpg",
        sareeDetailMedia: "/assets/photos/sakshi-saree-flash-landour.jpg",
        alt: "Warm steaming cup of chai in morning mist beside Sakshi on a misty Landour terrace",
        captions: [
          "Subah ki garm chai haath mein, khule baal, aur Sita Ramam jaisi light pink saree... hawa mein udta pallu aur bina kisi wajah ke aayi ek pyari si muskaan.",
        ],
      },
      {
        id: "d-waiting-rain",
        media: "/assets/media/landour-waterfall.jpg",
        video: "/assets/media/landour-waterfall.mp4",
        alt: "Distant mountain waterfall under gathering monsoon clouds",
        cueTitle: "Barso Re Megha",
        captions: [
          "Paas kahin jharne ki awaaz, ghirte hue baadal... aur kisi purane gaane ki tarah baarish ke aane ka intezaar.",
        ],
      },
      {
        id: "e-rain-dance",
        media: "/assets/media/landour-rain.jpg",
        video: "/assets/media/landour-rain.mp4",
        alt: "Slow rain droplets falling across green leaves in the hills",
        captions: [
          "Aur phir achanak rimjhim baarish shuru ho jaaye... sab kuch bhool kar is pal mein kho jaana, bilkul befikar hokar muskuraate hue.",
        ],
        songLineA: [
          "",
          "",
        ],
        songLineB: "",
      },
      {
        id: "f-peacock",
        media: "/assets/media/landour-peacock.jpg",
        alt: "Real peacock fanning its feathers in gentle rain",
        captions: [
          "Itni saadgi aur khushi dekh kar toh shayad mor bhi saath jhoom uthe — jaise poori vaadi tumhare saath jashn mana rahi ho.",
        ],
      },
      {
        id: "g-snowfall",
        rainMedia: "/assets/media/landour-rain.jpg",
        snowMedia: "/assets/media/landour-snow.jpg",
        alt: "First quiet snowfall settling over misty mountain pines",
        captions: [
          "Aur dheere-dheere baarish pehli barf mein badal jaaye... waqt ek pal ko ruk sa jaaye, bas tumhari muskaan aur yeh khoobsurat din hamesha yaad rahe.",
        ],
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 4: GALLERY ("Sakshi, as she is")
  // Full-bleed sticky editorial frames with tap/auto crossfade & calm music.
  // ---------------------------------------------------------------------------
  chapter4: {
    heading: "Sakshi, as she is",
    trackKey: "aaogeJabTum",
    photos: [
      {
        src: "/assets/photos/sakshi-saree-flash-landour.jpg",
        alt: "Sakshi smiling brightly on a misty Landour terrace in a blush pink organza saree",
        layout: "full-bleed",
        objectPosition: "50% 24%",
        caption: "Landour ki thandi shaam aur woh light pink saree waala noor",
        useForReveal: false,
      },
      {
        src: "/assets/photos/sakshi-saree-flash-curtains.jpg",
        alt: "Sakshi smiling warmly in vintage 35mm flash beside sheer curtains wearing a blush pink saree",
        layout: "full-bleed",
        objectPosition: "50% 22%",
        caption: "bas aise hi hamesha hasti aur chamakti raho, Sakshi",
        useForReveal: false,
      },
      {
        src: "/assets/photos/bh.jpg",
        alt: "Sakshi smiling softly while holding a red rose and baby's breath",
        layout: "full-bleed",
        objectPosition: "48% 24%",
        caption: "haath mein phool aur nazrein jhuka kar aayi woh sabse pyari muskaan",
        useForReveal: true,
      },
      {
        src: "/assets/photos/bl.jpg",
        alt: "Sakshi smiling in a cafe with open hair and a takeaway cup",
        layout: "full-bleed",
        objectPosition: "50% 28%",
        caption: "coffee ke saath thodi si baatein, khule baal aur bina filter ki khushi",
        useForReveal: false,
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 5: CALM RIVER (IN YOUR OWN WORDS, ZERO SADNESS)
  // Uses your exact Hinglish writing while dropping the tears/tsunami lines.
  // ---------------------------------------------------------------------------
  chapter5: {
    media: "/assets/media/calm-river.jpg",
    alt: "Still mountain river reflecting soft morning light",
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
        id: "think-of-nature",
        mood: "glint",
        text: "Toh malik bas aise hi hamesha khush rha kr , kyunki teri ek hasi se hi pura jagat aur nature khush rehta h !",
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // CHAPTER 6: THE REVEAL (FINALE)
  // Crisp whole-word portrait built from Sakshi's name, birthday wishes,
  // Devanagari verse words, and Landour motifs.
  // ---------------------------------------------------------------------------
  chapter6: {
    referencePhoto: "/assets/photos/bh.jpg",
    finalHeading: "Happy Birthday, Sakshi",
    closingLine: "Stay this cute, keep dancing, keep inspiring. From your biggest fan.",
    replayLabel: "Watch again",
    timings: {
      cloudDriftSec: 2.0,
      settleEndSec: 8.8,
      holdEndSec: 11.4,
      dissolveEndSec: 14.2,
      totalSec: 15.2,
    },
    portraitPhrases: [
      "Sakshi",
      "Happy",
      "Birthday",
      "साक्षी",
      "ताज़गी",
      "चाँदनी",
      "सादगी",
      "मुस्कान",
      "नूर",
      "Landour",
      "chai",
      "pink",
      "saree",
      "open",
      "hair",
      "smile",
      "drizzle",
      "phool",
      "mithas",
      "taazgi",
      "khushi",
      "Sita",
      "Ramam",
      "जन्मदिन",
      "रोशन",
      "बर्फ",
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
      dilSeDil: {
        src: "/assets/audio/dil-se-dil.mp3",
        label: "Dil Se Dil",
        preload: false,
        startSec: 43,
        endSec: 70,
      },
      aaogeJabTum: {
        src: "/assets/audio/aaoge-jab-tum.mp3",
        label: "Aaoge Jab Tum",
        preload: false,
        startSec: 62,
        endSec: 112,
      },
      barsoReMegha: {
        src: "/assets/audio/barso-re-megha.mp3",
        label: "Barso Re Megha",
        preload: false,
        enabled: false,
      },
      dreamGirl: {
        src: "/assets/audio/dream-girl.mp3",
        label: "Dream Girl (Kisi Shayar Ki Ghazal)",
        preload: false,
        startSec: 34,
        endSec: 88,
      },
    },
    ambient: {
      birdsong: { src: "/assets/audio/ambient-birdsong.mp3", baseVolume: 0.14, enabled: false },
      waterfall: { src: "/assets/audio/ambient-waterfall.mp3", baseVolume: 0.16, enabled: false },
      rain: { src: "/assets/audio/ambient-rain.mp3", baseVolume: 0.24, enabled: false },
      wind: { src: "/assets/audio/ambient-wind.mp3", baseVolume: 0.12, enabled: false },
    },
  },
};
