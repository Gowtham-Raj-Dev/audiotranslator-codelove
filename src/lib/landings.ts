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
    title: "Tamil Audio to English Translator Free — Voice & SRT (No Login)",
    description: "Translate Tamil audio and video to English text free, line by line with times. Get English subtitles and an English voice too. Runs in your browser.",
    h1: "Tamil audio to English, line by line",
    intro: "Upload Tamil speech, a song, a voice note or a video. See every Tamil line next to its English meaning, with the time it was said. Then download English subtitles or English audio.",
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
      { q: "Can I get the English as audio?", a: "Yes. After translating, press “Make English audio”. Pick a male or female voice and download MP3 or WAV. For a video, the sound is taken out and the English audio stays in sync with it." },
      { q: "Do you see my audio?", a: "No. Your file goes from your browser straight to Google (with your own key) for translation. The English audio is made on your own device. Nothing reaches our server." },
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
      { q: "Which English voices are there?", a: "Nine voices: US and UK, male and female. You can change the speed and keep the audio in sync with the original timing." },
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
        p: ["Download an English SRT and upload it to YouTube, or make English audio that stays in sync with your video and download it as MP3."],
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
    title: "Malayalam Audio to English Translator Free — Voice & SRT (No Login)",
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
        h2: "Kannada video to English audio",
        p: ["The sound is taken out of your video and translated. With “In sync” timing each English line starts when the Kannada line did and fits the same time, so the English MP3 lines up with the video."],
      },
    ],
    faqs: [
      { q: "Does it work on phones?", a: "Yes. Translation with Gemini is fast on any phone. Making the English voice on a phone works but is slower than on a computer." },
      { q: "Which formats can I upload?", a: "MP3, WAV, M4A, OPUS, OGG, MP4, MOV, MKV, WebM and most others." },
      { q: "Can I translate into Hindi instead?", a: "Yes. Pick Hindi (or another language) under “To”. English audio is only for English." },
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
    menu: "Tamil video to English audio",
    title: "Tamil Video to English Audio – Translate Video Sound Free",
    description: "Take the sound out of a Tamil video and translate it into English text and English audio, in sync with the video. Free MP3, in your browser.",
    h1: "Tamil video to English audio",
    intro: "Drop a Tamil video. We take its sound out, translate every line into English, and speak it in a natural English voice that stays in time with the video. Download the English audio as MP3.",
    language: "tamil",
    video: true,
    sections: [
      {
        h2: "How it works",
        p: [
          "1. The page takes the audio out of your video (the picture is not uploaded or changed). 2. Gemini translates every Tamil line into English and keeps its time. 3. You check and fix the English. 4. Kokoro, an open voice model, speaks each line in your browser. 5. Download the English audio as MP3 or WAV, plus the original audio and English subtitles if you want them.",
        ],
      },
      {
        h2: "Stays in sync with the video",
        p: [
          "With “In sync” timing every English line starts at the second the Tamil line started and has to finish in the same time. English is often longer than Tamil, so a line that would run over is spoken again a little faster (up to about 1.5×), and the silence the voice model adds around each line is cut. So the English audio lines up with the video from start to end: drop it on the video in CapCut, VN or Premiere and it fits.",
          "If you want, the page can also put the English audio back on the video for you, keeping the original music quietly underneath. The voice then speaks exactly when the person speaks. Their lip movements are not changed: that needs a lip-sync AI model that is far too heavy for a free browser tool.",
        ],
      },
    ],
    faqs: [
      { q: "Is the video uploaded?", a: "No. Only the sound is sent to Google for translation, with your own key. The English audio is made on your device." },
      { q: "Will the English audio match my video?", a: "Yes, with “In sync” timing each English line sits where the Tamil line was. The track is as long as the video, so it lines up when you add it in your editor." },
      { q: "Some lines sound fast. Why?", a: "Those English lines were longer than the Tamil ones, so they were sped up to stay in sync. Click the line, say it in fewer words, and press Update for a calmer voice." },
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
