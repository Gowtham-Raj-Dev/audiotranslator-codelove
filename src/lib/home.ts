import type { Faq } from "@/lib/landings";

export const HOME_FAQS: Faq[] = [
  {
    q: "Is Audio Translator free?",
    a: "Yes. Translation runs on your own free Google Gemini key, so neither you nor we pay within Google's free daily limit. The English voice is made on your own device for free. No sign-up, no watermark.",
  },
  {
    q: "What's the difference between Audio Translator and Audio to Text?",
    a: "Audio to Text writes speech down in the same language (Tamil speech → Tamil text or Tanglish). Audio Translator changes the language: Tamil speech → English text, English subtitles and an English voice.",
  },
  {
    q: "Which languages can it translate from?",
    a: "Tamil, Hindi, Telugu, Malayalam, Kannada, Marathi, Bengali, Urdu, Arabic, Spanish, French, German, Portuguese, Russian, Japanese, Korean, Chinese, Indonesian, English, or Auto detect. You can translate into English and 17 other languages; the voice is for English.",
  },
  {
    q: "Can I get English audio from Tamil audio or video?",
    a: "Yes. After the translation, press “Make English audio”, pick one of nine natural voices and download MP3 or WAV. For a video, its sound is taken out and translated, and the English audio stays in sync with the video.",
  },
  {
    q: "How do I get English subtitles for a Tamil video?",
    a: "Drop the video, translate it, then open Download and choose Subtitles (.srt). Upload the SRT in YouTube Studio under Subtitles, or import it into your video editor.",
  },
  {
    q: "Is my audio uploaded to your server?",
    a: "No. We have no upload server. For translation, the sound goes straight from your browser to Google using your own key. The English audio is made on your device.",
  },
  {
    q: "Why do I need a Gemini key?",
    a: "Good Tamil to English translation needs a large AI model. With your own free key you get your own free daily allowance from Google, your files go straight to Google, and we never pay for (or see) your audio.",
  },
  {
    q: "Can it work without a key?",
    a: "Yes, roughly. The free on-device engine translates speech straight into English with Whisper. It is fine for clear speech, but much weaker for Tamil and doesn't show the original text.",
  },
];
