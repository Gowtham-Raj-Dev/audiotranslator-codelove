import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Terms of Use", description: "Terms for using Audio Translator, the free audio and video translator by CodeLove.", path: "/terms/" });

export default function Page() {
  return (
    <SimplePage eyebrow="Legal" title="Terms of Use" intro="Last updated: 7 December 2026">
      <h2>Using the tool</h2>
      <p>Audio Translator is free to use for personal and commercial work. You may only process recordings that you own or have permission to use, and you are responsible for how you use the translations, subtitles, voices and videos you create. Do not use the English voice to pretend to be a real person.</p>
      <h2>Accuracy</h2>
      <p>Speech recognition and machine translation make mistakes, especially with noise, music, slang and overlapping voices. Translations are provided as is, without any warranty. Have important text (legal, medical, official) checked by a person who knows both languages before you rely on it.</p>
      <h2>Your Gemini key</h2>
      <p>When you use the Gemini engine, you use Google&apos;s service under your own account and Google&apos;s terms, including its free-tier limits. Any costs on your Google account are yours.</p>
      <h2>Availability</h2>
      <p>We may change, pause or stop any part of the site at any time. Third-party services (Google Gemini, Hugging Face model hosting) can be unavailable outside our control.</p>
      <h2>Liability</h2>
      <p>To the fullest extent allowed by law, CodeLove is not liable for any loss arising from use of the site or its output.</p>
      <h2>Contact</h2>
      <p>
        <a href="mailto:gowtham@codelove.in">gowtham@codelove.in</a>
      </p>
    </SimplePage>
  );
}
