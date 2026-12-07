/** Spoken languages, in the order people here pick them most. `whisper` is the name the local model knows. */
export type Language = {
  id: string;
  label: string;
  native: string;
  iso: string;
  whisper: string;
  /** Letters of the language's own script, used to clean the free model's output. */
  script?: RegExp;
};

export const LANGUAGES: Language[] = [
  { id: "auto", label: "Auto detect", native: "Auto", iso: "", whisper: "" },
  { id: "english", label: "English", native: "English", iso: "en", whisper: "english" },
  { id: "hindi", label: "Hindi", native: "हिन्दी", iso: "hi", whisper: "hindi", script: /[ऀ-ॿ]/ },
  { id: "spanish", label: "Spanish", native: "Español", iso: "es", whisper: "spanish" },
  { id: "arabic", label: "Arabic", native: "العربية", iso: "ar", whisper: "arabic", script: /[؀-ۿ]/ },
  { id: "french", label: "French", native: "Français", iso: "fr", whisper: "french" },
  { id: "portuguese", label: "Portuguese", native: "Português", iso: "pt", whisper: "portuguese" },
  { id: "tamil", label: "Tamil", native: "தமிழ்", iso: "ta", whisper: "tamil", script: /[஀-௿]/ },
  { id: "tanglish", label: "Tanglish", native: "Tamil in English letters", iso: "ta", whisper: "tamil" },
  { id: "telugu", label: "Telugu", native: "తెలుగు", iso: "te", whisper: "telugu", script: /[ఀ-౿]/ },
  { id: "bengali", label: "Bengali", native: "বাংলা", iso: "bn", whisper: "bengali", script: /[ঀ-৿]/ },
  { id: "urdu", label: "Urdu", native: "اردو", iso: "ur", whisper: "urdu", script: /[؀-ۿ]/ },
  { id: "malayalam", label: "Malayalam", native: "മലയാളം", iso: "ml", whisper: "malayalam", script: /[ഀ-ൿ]/ },
  { id: "kannada", label: "Kannada", native: "ಕನ್ನಡ", iso: "kn", whisper: "kannada", script: /[ಀ-೿]/ },
  { id: "marathi", label: "Marathi", native: "मराठी", iso: "mr", whisper: "marathi", script: /[ऀ-ॿ]/ },
  { id: "russian", label: "Russian", native: "Русский", iso: "ru", whisper: "russian" },
  { id: "german", label: "German", native: "Deutsch", iso: "de", whisper: "german" },
  { id: "japanese", label: "Japanese", native: "日本語", iso: "ja", whisper: "japanese", script: /[぀-ヿ一-鿿]/ },
  { id: "korean", label: "Korean", native: "한국어", iso: "ko", whisper: "korean", script: /[가-힯]/ },
  { id: "chinese", label: "Chinese", native: "中文", iso: "zh", whisper: "chinese", script: /[一-鿿]/ },
  { id: "indonesian", label: "Indonesian", native: "Bahasa Indonesia", iso: "id", whisper: "indonesian" },
];

export const getLanguage = (id: string) => LANGUAGES.find((l) => l.id === id) ?? LANGUAGES[0];

/** Tanglish is Tamil speech written in English letters: it is heard as Tamil. */
export const spokenLanguage = (id: string) => (id === "tanglish" ? "tamil" : id);

/** A language name from what a model reports ("ta", "tamil", "Tamil"). */
export function languageName(code?: string): string {
  if (!code) return "";
  const c = code.trim().toLowerCase();
  const hit = LANGUAGES.find((l) => l.id === c || l.iso === c || l.label.toLowerCase() === c);
  return hit && hit.id !== "auto" ? hit.label : code.charAt(0).toUpperCase() + code.slice(1);
}
