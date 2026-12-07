import type { Metadata } from "next";
import { Translator } from "@/components/Translator";
import { ToolPage } from "@/components/ToolPage";
import { EngineCompare, FaqSection, Features, HowItWorks, LanguagesStrip, Prose, SisterCta } from "@/components/Sections";
import { JsonLd } from "@/components/JsonLd";
import { pageMeta, toolJsonLd } from "@/lib/seo";
import { SITE } from "@/lib/site";
import { HOME_FAQS } from "@/lib/home";

export const metadata: Metadata = pageMeta({
  title: "Audio Translator Free: Tamil Audio & Video to English",
  description: SITE.description,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <>
      <JsonLd data={toolJsonLd({ name: "Audio Translator", description: SITE.description, path: "/" })} />
      <ToolPage
        eyebrow="Free · Tamil to English · Text, subtitles & voice"
        h1={
          <>
            Translate Tamil audio &amp; video <span className="accent-text">into English</span>
          </>
        }
        intro="Upload a voice note, speech, song or video. Read every line in English next to the original, with its time. Then download English subtitles or English audio that stays in sync with the original."
      >
        <Translator />
      </ToolPage>
      <div className="wrap">
        <HowItWorks />
        <Features />
      </div>
      <LanguagesStrip />
      <div className="wrap">
        <EngineCompare />
        <Prose
          sections={[
            {
              h2: "What does an audio translator do?",
              p: [
                "An audio translator listens to speech in one language and gives you its meaning in another. Audio Translator by CodeLove does it line by line: you see the original words, the English, and the second each line was said, so you can check it, make subtitles, or get English audio.",
                "It is made for Tamil first, because Tamil speech mixed with English is where most free tools fail, and it works just as well for Hindi, Telugu, Malayalam, Kannada and 15 more languages.",
              ],
            },
            {
              h2: "Translate vs transcribe",
              p: [
                "Translating changes the language: Tamil speech becomes English text or an English voice. Transcribing keeps the language: Tamil speech becomes Tamil text or Tanglish. This site translates. To write speech down in its own language, use our sister site Audio to Text.",
              ],
            },
            {
              h2: "Free English audio, made on your device",
              p: [
                "The English audio comes from Kokoro, a small open voice model that runs inside your browser. In sync mode each English line starts when the original line did and is fitted into the same time. The first time, the page downloads it (about 90 MB) and keeps it for next time. Nothing is sent anywhere, and there is no limit on how much you make.",
              ],
            },
          ]}
        />
        <FaqSection faqs={HOME_FAQS} />
        <SisterCta />
      </div>
    </>
  );
}
