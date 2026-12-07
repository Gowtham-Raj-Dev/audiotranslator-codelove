import type { Metadata } from "next";
import { SimplePage } from "@/components/SimplePage";
import { KeyButton } from "@/components/KeyButton";
import { FaqSection } from "@/components/Sections";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "How to Get a Free Gemini API Key (1 Minute Guide)",
  description: "Get a free Google Gemini API key from Google AI Studio in one minute, then use it for accurate Tamil to English audio translation. Safe, no card.",
  path: "/free-gemini-api-key/",
  absoluteTitle: true,
});

export default function Page() {
  return (
    <>
      <SimplePage
        eyebrow="Guide · 1 minute"
        title="Get your free Gemini API key"
        intro="The Gemini engine gives the best translation, especially from Tamil and mixed Tamil-English speech. It runs on your own free key from Google, so it costs nothing and your audio never touches our server."
      >
        <h2>Step 1: Open Google AI Studio</h2>
        <p>
          Go to{" "}
          <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
            aistudio.google.com/app/apikey
          </a>{" "}
          and sign in with any Google (Gmail) account. Accept the terms if it asks. No credit card is needed.
        </p>
        <h2>Step 2: Create an API key</h2>
        <p>
          Click <strong>Create API key</strong>. If it asks for a project, pick the one it suggests or create a new one. A key that starts with <code>AIza</code> appears. Click the copy button next to it.
        </p>
        <h2>Step 3: Paste it here</h2>
        <p>Press the button below (or “Add free key” at the top of any page), paste the key and press Save. We check it with Google and show which Gemini model you can use.</p>
        <div className="not-prose my-6">
          <KeyButton />
        </div>
        <h2>Where is the key kept?</h2>
        <p>
          Only in this browser&apos;s local storage, on this device. When you translate a file, the page sends the sound and your key straight to Google&apos;s Gemini API (generativelanguage.googleapis.com). Our server never sees the key, the audio or the text. You can remove the key any time from the key button.
        </p>
        <h2>Is it really free?</h2>
        <p>
          Google gives every key a free daily allowance for its Flash models, which is plenty for personal use: many hours of audio per day for most people. If you hit the limit, the page tells you; wait until the next day or use the Free engine meanwhile. You only pay if you choose to turn on billing in Google Cloud yourself.
        </p>
        <p>
          On the free tier Google may use what you send to improve its products. If your recordings are confidential, use the Free engine (it runs only on your device, English only), or turn on billing for your key so Google&apos;s paid-tier data terms apply.
        </p>
        <h2>Keep your key private</h2>
        <ul>
          <li>Don&apos;t post it online or share it in screenshots.</li>
          <li>If you think it leaked, delete it in Google AI Studio and make a new one.</li>
          <li>Use the key only on sites you trust. This site is open about how it uses the key: the page code only ever sends it to Google.</li>
        </ul>
      </SimplePage>
      <div className="wrap">
        <FaqSection
          title="Key questions"
          faqs={[
            { q: "Do I need a credit card?", a: "No. Creating a key in Google AI Studio is free and needs only a Google account." },
            { q: "Why don't you just use your own key?", a: "One shared key would hit Google's limits quickly for everyone and cost money for every file. With your own key, you get your own free allowance and your audio goes straight to Google." },
            { q: "Can I use the same key on Audio to Text?", a: "Yes. Paste the same key on audiototext.codelove.in. Each site keeps it separately in your browser." },
            { q: "The page says my key isn't valid", a: "Copy it again from AI Studio (it starts with AIza and has no spaces). New keys can take a minute to start working." },
          ]}
        />
      </div>
    </>
  );
}
