export type Faq = { q: string; a: string };

export type Landing = {
  slug: string;
  kind: "language" | "use";
  menu: string;
  /** ≤60 characters, main search phrase first. */
  title: string;
  /** ≤160 characters. */
  description: string;
  h1: string;
  intro: string;
  /** Spoken language the tool starts with. */
  language: string;
  video?: boolean;
  sections: { h2: string; p: string[] }[];
  faqs: Faq[];
};

export const LANDINGS: Landing[] = [
  {
    slug: "tamil-audio-to-english",
    kind: "language",
    menu: "Tamil to English",
    title: "Tamil Audio to English Translation Free – Text & Voice",
    description: "Translate Tamil audio and video to English text free, line by line with times. Get English subtitles and an English voice too. Runs in your browser.",
    h1: "Tamil audio to English, line by line",
    intro: "Upload Tamil speech, a song, a voice note or a video. See every Tamil line next to its English meaning, with the time it was said. Then download English subtitles or an English voice.",
    language: "tamil",
    sections: [
      {
        h2: "Meaning first, not word for word",
        p: [
          "Tamil is full of expressions that make no sense when translated word by word: “romba nalla irukku” is not “very good is”, and “enna da panra” is closer to “what are you up to, man?” than “what do you do?”. The Gemini engine listens to the whole line and writes the English a native speaker would say, keeping names, tone and jokes where it can.",
          "Mixed speech is handled too. When the speaker drops English words into Tamil, the translation keeps them natural, and the original column shows the Tamil exactly as spoken.",
        ],
      },
      {
        h2: "Check it side by side",
        p: [
          "The result shows two columns: Tamil on the left, English on the right, with the time of each line. Click any line to hear it again. If an English line could be better, click it and type; your change goes into every download and into the English voice.",
        ],
      },
      {
        h2: "Who uses it",
        p: [
          "YouTubers who want English subtitles for a wider audience, families sharing grandparents' voice messages with relatives abroad, students working with Tamil interviews or lectures, and anyone who received a Tamil voice note and wants to understand every word.",
        ],
      },
    ],
    faqs: [
      { q: "Is Tamil to English translation free?", a: "Yes. The Gemini engine uses your own free Google API key, so it costs nothing within Google's free daily limit. There is no sign-up and no watermark." },
      { q: "How accurate is it?", a: "With clear speech the English is usually natural and correct. Heavy background music, noise and slang lower accuracy; you can fix any line by clicking it before you download." },
      { q: "Can I get the English as a voice?", a: "Yes. After translating, press “Make English voice”. Pick a male or female voice, and download it as MP3 or WAV. For a video, download the whole video with the English voice." },
      { q: "Do you see my audio?", a: "No. Your file goes from your browser straight to Google (with your own key) for translation. The English voice is made on your own device. Nothing reaches our server." },
    ],
  },
  {
    slug: "hindi-audio-to-english",
    kind: "language",
    menu: "Hindi to English",
    title: "Hindi Audio to English Translation Free – Text & Voice",
    description: "Translate Hindi audio and video to English text free, line by line with timestamps. Download English subtitles or an English voice. No sign-up.",
    h1: "Hindi audio to English translation",
    intro: "Upload Hindi speech, a call recording or a video and get natural English for every line, with the Hindi beside it and the time it was said.",
    language: "hindi",
    sections: [
      {
        h2: "Hinglish welcome",
        p: [
          "People rarely speak pure Hindi. The Gemini engine understands Hindi mixed with English and writes clean English, keeping names and the speaker's tone. The original column shows the Hindi in Devanagari.",
          "Without a key, the free engine can still make rough English on your device; it is useful for clear speech but misses slang.",
        ],
      },
      {
        h2: "Subtitles and voice",
        p: ["Download English SRT subtitles for YouTube or your editor, or make an English voice track with natural male and female voices, free, right in your browser."],
      },
    ],
    faqs: [
      { q: "Can it translate Hindi songs?", a: "Yes. Gemini follows sung lyrics well and gives the meaning in English line by line." },
      { q: "Which English voices are there?", a: "Nine voices: US and UK, male and female. You can change the speed and choose whether lines follow the original timing." },
      { q: "Is there a length limit?", a: "No fixed limit. Long files are done in one-minute parts, three at a time." },
    ],
  },
  {
    slug: "telugu-audio-to-english",
    kind: "language",
    menu: "Telugu to English",
    title: "Telugu Audio to English Translation Free Online",
    description: "Translate Telugu audio and video to English text and English voice free, with the time of every line. English subtitles (SRT) too.",
    h1: "Telugu audio to English translation",
    intro: "Get every Telugu line in natural English, side by side with the original and the time it was said. Download subtitles or an English voice.",
    language: "telugu",
    sections: [
      {
        h2: "Natural English from Telugu",
        p: ["Telugu speech, films clips, interviews and songs are translated by meaning, not word by word. Telugu text is shown in Telugu script next to the English so you can check each line."],
      },
      {
        h2: "Use it for videos",
        p: ["Download an English SRT and upload it to YouTube, or make a full English voice and download your video with the English sound. The original background sound can stay underneath, quietly."],
      },
    ],
    faqs: [
      { q: "Do I need an account?", a: "No. You only need a free Gemini key from Google AI Studio for the accurate engine. It takes a minute." },
      { q: "Can I edit the English?", a: "Yes. Click any English line and type. Downloads and the voice use your edited text." },
      { q: "Is my video uploaded?", a: "Only the sound is sent, from your browser straight to Google with your own key. The video itself stays on your device." },
    ],
  },
  {
    slug: "malayalam-audio-to-english",
    kind: "language",
    menu: "Malayalam to English",
    title: "Malayalam Audio to English Translation Free Online",
    description: "Translate Malayalam audio and video to English text free, line by line with timestamps. English subtitles and English voice included.",
    h1: "Malayalam audio to English translation",
    intro: "Upload Malayalam speech or video. See the Malayalam and its English meaning line by line, with times, and download subtitles or an English voice.",
    language: "malayalam",
    sections: [
      {
        h2: "Fast speech, long words",
        p: ["Malayalam's long compound words and quick speech are hard for word-by-word tools. Gemini listens to whole lines and writes plain English that keeps the meaning."],
      },
      {
        h2: "Share it in English",
        p: ["Copy the English, download a Word file, or make an English voice to share with friends and family who don't speak Malayalam."],
      },
    ],
    faqs: [
      { q: "Can it translate Malayalam film dialogues?", a: "Yes. Upload the clip; each dialogue line gets its English meaning and time." },
      { q: "What if my key's free limit runs out?", a: "The page tells you. Wait until the next day, or use the free on-device engine for rough English meanwhile." },
      { q: "Is it free?", a: "Yes, completely, with your own free Google key." },
    ],
  },
  {
    slug: "kannada-audio-to-english",
    kind: "language",
    menu: "Kannada to English",
    title: "Kannada Audio to English Translation Free Online",
    description: "Translate Kannada audio and video to English text and voice free, with the time of every line. Download English SRT subtitles.",
    h1: "Kannada audio to English translation",
    intro: "Turn Kannada speech and videos into natural English, side by side with the Kannada and the time of each line.",
    language: "kannada",
    sections: [
      {
        h2: "Kannada in, English out",
        p: ["Kannada text appears in Kannada script and the English beside it. Fix any line with a click, then download English subtitles, text or an English voice."],
      },
      {
        h2: "Dub a video in English",
        p: ["Choose “Match original” timing so each English line starts when the Kannada line did, then download your video with the English voice."],
      },
    ],
    faqs: [
      { q: "Does it work on phones?", a: "Yes. Translation with Gemini is fast on any phone. Making the English voice on a phone works but is slower than on a computer." },
      { q: "Which formats can I upload?", a: "MP3, WAV, M4A, OPUS, OGG, MP4, MOV, MKV, WebM and most others." },
      { q: "Can I translate into Hindi instead?", a: "Yes. Pick Hindi (or another language) under “To”. The English voice is only for English." },
    ],
  },
  {
    slug: "english-subtitles-for-tamil-video",
    kind: "use",
    menu: "English subtitles for Tamil video",
    title: "English Subtitles for Tamil Video – Free SRT Generator",
    description: "Make English subtitles for any Tamil video free: correct timing, natural English, edit before download. SRT and VTT for YouTube, Premiere, CapCut.",
    h1: "English subtitles for Tamil videos",
    intro: "Drop a Tamil video and get English subtitles with the right timing. Check each line next to the Tamil, fix anything, and download SRT for YouTube or your editor.",
    language: "tamil",
    video: true,
    sections: [
      {
        h2: "Reach viewers who don't speak Tamil",
        p: [
          "English subtitles open a Tamil video to viewers across India and the world, and help YouTube understand and recommend it. Many people also watch with the sound off: subtitles keep them watching.",
          "Each subtitle line keeps the time of the Tamil line it translates, so it appears exactly when the words are spoken.",
        ],
      },
      {
        h2: "Upload to YouTube",
        p: [
          "In YouTube Studio open your video → Subtitles → Add language (English) → Upload file → With timing, and pick the SRT you downloaded. You can also import the SRT into CapCut, VN, Premiere Pro or DaVinci Resolve to style burned-in captions.",
          "Want subtitles in Tamil itself? Use our sister site Audio to Text.",
        ],
      },
    ],
    faqs: [
      { q: "SRT or VTT?", a: "SRT works almost everywhere (YouTube, editors, players). VTT is for web players. Both are in the Download menu; choose English, Original or Both." },
      { q: "Can I have Tamil and English together?", a: "Yes. In Download choose “Both” to get two-line subtitles: Tamil on top, English below." },
      { q: "Will the timing be right?", a: "Lines start and end close to the spoken words. Click a line to check it against the video before you download." },
    ],
  },
  {
    slug: "tamil-video-to-english-voice",
    kind: "use",
    menu: "Tamil video to English voice",
    title: "Tamil Video to English Voice – Free AI Dubbing Online",
    description: "Dub a Tamil video into English free: translate every line, make a natural English voice, and download the video with English sound. In your browser.",
    h1: "Dub a Tamil video into English",
    intro: "Translate a Tamil video line by line, turn the English into a natural voice, and download the same video with English sound, with the original music kept quietly underneath.",
    language: "tamil",
    video: true,
    sections: [
      {
        h2: "How the free dubbing works",
        p: [
          "1. Gemini translates every Tamil line into English and keeps its time. 2. You check and fix the English. 3. Kokoro, an open voice model, speaks each line in your browser in the voice you pick. 4. With “Match original” timing each English line starts when the Tamil line did, and the page builds your new video with FFmpeg, also in your browser.",
          "The picture is copied untouched, so the video quality stays exactly the same.",
        ],
      },
      {
        h2: "Honest limits",
        p: [
          "The English voice is a different voice from the speaker's, and there is no lip-sync. English lines are often longer than Tamil ones; if a line runs long, the next one waits, so very fast speech can drift. Shorten long English lines in the editor, or raise the speed to 1.1×, for a tighter dub.",
        ],
      },
    ],
    faqs: [
      { q: "Is the dubbing really free?", a: "Yes. Translation uses your own free Google key and the voice is made on your device, so there's nothing to pay." },
      { q: "Can I keep the background music?", a: "Yes. Leave “Keep the original sound quietly” on: the original sound plays softly under the English voice." },
      { q: "Can it copy the speaker's own voice?", a: "No. Voice cloning isn't free or reliable in a browser, so you choose from nine natural English voices." },
    ],
  },
  {
    slug: "translate-voice-note-to-english",
    kind: "use",
    menu: "Voice note to English",
    title: "Translate Voice Note to English – WhatsApp Audio Free",
    description: "Translate a WhatsApp voice note or any recording into English text free: Tamil, Hindi, Telugu, Malayalam and more. Private, in your browser.",
    h1: "Translate a voice note to English",
    intro: "Got a long voice message in Tamil, Hindi or another language? Drop it here and read it in English in seconds, line by line.",
    language: "auto",
    sections: [
      {
        h2: "Getting the voice note onto this page",
        p: [
          "Android: long-press the voice note → Share → save to Files, then choose it here. iPhone: long-press → Forward → Share → Save to Files. WhatsApp Web or Desktop: open the menu on the voice note and choose Download. WhatsApp voice notes are .opus or .ogg files; both work.",
        ],
      },
      {
        h2: "Auto detect the language",
        p: ["Leave “From” on Auto detect and the language is worked out for you, which helps when you don't know what language the message is in."],
      },
    ],
    faqs: [
      { q: "Is it private?", a: "Your voice note is sent only to Google, from your browser, with your own key. We never receive it." },
      { q: "Can I reply in Tamil?", a: "This tool translates speech. To turn your own recording into text in its language, use Audio to Text." },
      { q: "Does it work on my phone?", a: "Yes, in Chrome or Safari on Android and iPhone." },
    ],
  },
];

export const getLanding = (slug: string) => {
  const l = LANDINGS.find((x) => x.slug === slug);
  if (!l) throw new Error(`Unknown landing ${slug}`);
  return l;
};
