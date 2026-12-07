import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Contact", description: "Contact the maker of Audio Translator: bug reports, translation issues, voice and language requests.", path: "/contact/" });

export default function Page() {
  return (
    <SimplePage eyebrow="Contact" title="Talk to us" intro="Bug, a bad translation, a voice or language you want? We read every message.">
      <h2>Email</h2>
      <p>
        <a href="mailto:gowtham@codelove.in">gowtham@codelove.in</a>. Please include the languages, the engine (Free or Gemini) and, if you can, a short sample of what went wrong.
      </p>
      <h2>WhatsApp</h2>
      <p>
        <a href="https://wa.me/916369494396" target="_blank" rel="noopener noreferrer">
          Chat on WhatsApp
        </a>
      </p>
      <h2>Never send</h2>
      <p>Your Gemini API key or private recordings. We never need them to help you.</p>
    </SimplePage>
  );
}
