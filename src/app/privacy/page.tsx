import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Privacy Policy", description: "How Audio Translator handles your files, your Gemini key and analytics. Files are never uploaded to our server.", path: "/privacy/" });

export default function Page() {
  return (
    <SimplePage eyebrow="Legal" title="Privacy Policy" intro="Last updated: 7 December 2026">
      <h2>Your files</h2>
      <p>
        We do not run an upload server. Audio and video files you choose are read by your own browser. With the <strong>Free engine</strong>, the file and the text never leave your device. With the <strong>Gemini engine</strong>, the sound (not the picture of a video) is sent in parts directly from your browser to Google&apos;s Gemini API using your own API key; we never receive it. Google handles that data under its own terms:{" "}
        <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noopener noreferrer">
          Gemini API Additional Terms
        </a>
        . On Google&apos;s free tier, Google may use submitted content to improve its products.
      </p>
      <h2>Your Gemini API key</h2>
      <p>If you add a key, it is stored only in your browser&apos;s local storage on this device and sent only to Google. You can remove it at any time with the key button at the top of the page.</p>
      <h2>Speech models</h2>
      <p>The Free engine and the English voice download open models (Whisper and Kokoro) from Hugging Face (huggingface.co) the first time you use them and keep them in your browser&apos;s cache. The English audio (and a video with it, if you ask for one) is made on your device. These downloads contain no data about you or your files.</p>
      <h2>Analytics and ads</h2>
      <p>
        We count visits with Google Analytics and our own simple counter (admin.codelove.in) to see which pages are used. These record pages visited, rough location, device type and clicks, never file contents or text. The site may show Google AdSense ads; Google may use cookies to show them. You can control ad personalisation at{" "}
        <a href="https://adssettings.google.com" target="_blank" rel="noopener noreferrer">
          adssettings.google.com
        </a>
        .
      </p>
      <h2>Children</h2>
      <p>The site is not directed at children under 13 and collects no personal information from anyone.</p>
      <h2>Contact</h2>
      <p>
        Questions about privacy: <a href="mailto:gowtham@codelove.in">gowtham@codelove.in</a>.
      </p>
    </SimplePage>
  );
}
