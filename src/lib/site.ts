const IS_PROD = process.env.NODE_ENV === "production";

export const SITE = {
  name: "Audio Translator",
  shortName: "AudioTranslator",
  domain: "audiotranslator.codelove.in",
  tagline: "Tamil audio to English text and English voice",
  // ≤160 chars so Google shows it whole
  description:
    "Free audio translator: turn Tamil, Hindi, Telugu or Malayalam speech into English text, English subtitles and an English voice. Video too. No sign-up.",
  url: IS_PROD ? "https://audiotranslator.codelove.in" : "http://localhost:3000",
  creator: "Gowtham",
  creatorUrl: "https://gowtham.codelove.in",
  brand: "CodeLove",
  brandUrl: "https://codelove.in",
  email: "gowtham@codelove.in",
} as const;

export const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: "Audio Translator by CodeLove: Tamil audio to English text, subtitles and English voice, free in the browser",
} as const;

/** Google Analytics 4 measurement ID for this site (create a property, paste it here; empty = off). */
export const GA_ID: string = "G-SYY2JPSHHB";

/** The sister site: the same speech kept in its own language (transcripts with times). */
export const SISTER = { name: "Audio to Text", url: "https://audiototext.codelove.in" } as const;

export const NAV_LINKS = [
  { label: "Translate Audio", href: "/" },
  { label: "Tamil to English", href: "/tamil-audio-to-english/" },
  { label: "English Subtitles", href: "/english-subtitles-for-tamil-video/" },
  { label: "Free API Key", href: "/free-gemini-api-key/" },
] as const;

/** Every CodeLove site, the same labels as the other sites' footers. */
export const NETWORK_LINKS: readonly { label: string; href: string; title?: string }[] = [
  { label: "CodeLove", href: "https://codelove.in", title: "CodeLove — Main Hub" },
  { label: "Gowtham", href: "https://gowtham.codelove.in", title: "Gowtham — Developer portfolio" },
  { label: "Free 3D Models", href: "https://models.codelove.in", title: "Free 3D model library" },
  { label: "Free 3D Games", href: "https://games.codelove.in", title: "Free 3D games in browser" },
  { label: "Insta Downloader", href: "https://downloader.codelove.in", title: "Free Instagram Reels, video & photo downloader" },
  { label: "Link in Bio", href: "https://linkinbio.codelove.in", title: "Free link-in-bio pages" },
  { label: "Video Cut", href: "https://videocut.codelove.in", title: "Free video cutter & YouTube Shorts cutter" },
  { label: "Video to GIF", href: "https://videotogif.codelove.in", title: "Convert video to GIF" },
  { label: "Video to Images", href: "https://videotoimages.codelove.in", title: "Extract frames, compress & convert videos" },
  { label: "Free AI Video Maker", href: "https://videomaker.codelove.in", title: "Free AI video maker: script to talking cartoon or text video" },
  { label: "Free YouTube Automation", href: "https://utubeflow.codelove.in", title: "Bulk upload & schedule YouTube videos" },
  { label: "Free Java Games", href: "https://javaplay.codelove.in", title: "Play old Java J2ME phone games" },
  { label: "VOLTARC Arcade", href: "https://voltarc.codelove.in", title: "Play 3,000+ instant HTML5 & 3D browser games" },
  { label: "Satisfying Video Maker", href: "https://satisfying-video-maker.codelove.in", title: "Browser physics simulation & ASMR video studio" },
  { label: "Toolkit – Free Online Tools", href: "https://toolkit.codelove.in", title: "Free online file, image & developer converters" },
  { label: "Webly – Website Tools", href: "https://webly.codelove.in", title: "Free website tools: analytics, SEO audit & site checks" },
  { label: "Minisites – Small Website", href: "https://minisites.codelove.in", title: "Free small website builder — your own site at minisites.codelove.in/yourname" },
  { label: "Noise Remover", href: "https://noiseremover.codelove.in", title: "Free AI noise remover for voice, audio and video" },
  { label: "Audio to Text", href: "https://audiototext.codelove.in", title: "Free audio & video to text with timestamps: Tamil, Tanglish, English" },
  { label: "CodeLove Apps", href: "https://apps.codelove.in", title: "Free Android games and tools (APK)" },
];
