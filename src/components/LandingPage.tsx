import { Translator } from "@/components/Translator";
import { ToolPage } from "@/components/ToolPage";
import { FaqSection, HowItWorks, Prose, SisterCta } from "@/components/Sections";
import { Reveal } from "@/components/Reveal";
import { JsonLd } from "@/components/JsonLd";
import { getLanding, LANDINGS } from "@/lib/landings";
import { pageMeta, toolJsonLd } from "@/lib/seo";

export function landingMeta(slug: string) {
  const l = getLanding(slug);
  return pageMeta({ title: l.title, description: l.description, path: `/${slug}/`, absoluteTitle: true });
}

/** One search-phrase page: the same tool, set up for one language or use, with its own guide and FAQ. */
export function LandingPage({ slug }: { slug: string }) {
  const l = getLanding(slug);
  const related = LANDINGS.filter((x) => x.slug !== slug);
  return (
    <>
      <JsonLd data={toolJsonLd({ name: l.h1, description: l.description, path: `/${slug}/` })} />
      <ToolPage eyebrow={l.menu} h1={l.h1} intro={l.intro}>
        <Translator defaultSource={l.language} videoFirst={l.video} />
      </ToolPage>
      <div className="wrap">
        <HowItWorks />
        <Prose sections={l.sections} />
        <FaqSection faqs={l.faqs} />
        <section className="py-10">
          <Reveal>
            <h2 className="text-center text-[22px] font-extrabold">More free tools</h2>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {[{ slug: "", menu: "Audio translator" }, ...related].map((x) => (
                <a key={x.slug} href={`/${x.slug ? `${x.slug}/` : ""}`} className="rounded-full border border-[color:var(--border)] px-3.5 py-1.5 text-[13px] font-medium text-[color:var(--muted)] transition-colors hover:border-[color:var(--accent-line)] hover:text-[color:var(--accent)]">
                  {x.menu}
                </a>
              ))}
            </div>
          </Reveal>
        </section>
        <SisterCta />
      </div>
    </>
  );
}
