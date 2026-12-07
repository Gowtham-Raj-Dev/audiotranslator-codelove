import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";
import { pageMeta } from "@/lib/seo";
import { SISTER } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "About Audio Translator", description: "Audio Translator is a free tool by CodeLove that translates speech in 20 languages into English text, English subtitles and an English voice, in your browser.", path: "/about/" });

export default function Page() {
  return (
    <SimplePage eyebrow="About" title="About Audio Translator" intro="A free, private way to understand and share speech in English, in any of 20 languages.">
      <h2>Why we built it</h2>
      <p>
        Free translators work on typed text. Speech is harder: you first need to know what was said, then what it means, then you still want subtitles or a voice to share it. Paid tools do this for a monthly fee. We wanted one free page: drop a video in any language, check every line in English, and download subtitles or English audio that stays in sync with it.
      </p>
      <h2>How it works</h2>
      <p>
        The <strong>Gemini engine</strong> sends the sound straight from your browser to Google&apos;s Gemini API with your own free key, and gets back each line with its time, the original words and the English. The <strong>Free engine</strong> runs OpenAI&apos;s open Whisper model on your device and translates into English directly. For a video, FFmpeg takes the sound out right in your browser. The <strong>English audio</strong> is made by Kokoro, an open text-to-speech model that also runs on your device, with every line fitted into the time the original line took so it stays in sync. We never receive your files.
      </p>
      <h2>Who makes it</h2>
      <p>
        Audio Translator is part of <a href="https://codelove.in">CodeLove</a>, a set of free web tools, apps and games made by <a href="https://gowtham.codelove.in">Gowtham</a> in Tamil Nadu, India. Its sister site <a href={SISTER.url}>{SISTER.name}</a> writes speech down in its own language, with the time of every line.
      </p>
      <h2>Contact</h2>
      <p>
        Found a bad translation pattern, a bug, or want a new voice or language? Write to <a href="mailto:gowtham@codelove.in">gowtham@codelove.in</a>.
      </p>
    </SimplePage>
  );
}
