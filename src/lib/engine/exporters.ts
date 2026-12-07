import { clock, stamp } from "./format";
import type { Segment } from "./types";

export type ExportKind = "txt" | "txt-times" | "srt" | "vtt" | "doc" | "json";
export type Which = "text" | "translation" | "both";

export const EXPORTS: { id: ExportKind; label: string; hint: string; ext: string; mime: string }[] = [
  { id: "txt", label: "Text (.txt)", hint: "Plain text, no times", ext: "txt", mime: "text/plain;charset=utf-8" },
  { id: "txt-times", label: "Text with times (.txt)", hint: "[00:12] before every line", ext: "txt", mime: "text/plain;charset=utf-8" },
  { id: "srt", label: "Subtitles (.srt)", hint: "YouTube, Premiere, CapCut", ext: "srt", mime: "application/x-subrip;charset=utf-8" },
  { id: "vtt", label: "Web subtitles (.vtt)", hint: "HTML5 video, Vimeo", ext: "vtt", mime: "text/vtt;charset=utf-8" },
  { id: "doc", label: "Word (.doc)", hint: "Opens in Word & Google Docs", ext: "doc", mime: "application/msword" },
  { id: "json", label: "JSON (.json)", hint: "For developers", ext: "json", mime: "application/json" },
];

const line = (s: Segment, which: Which) =>
  which === "translation" ? s.translation || s.text : which === "both" && s.translation ? `${s.text}\n${s.translation}` : s.text;

const who = (s: Segment) => (s.speaker ? `${s.speaker}: ` : "");

export function exportText(segs: Segment[], kind: ExportKind, which: Which = "text", title = "Transcript"): string {
  switch (kind) {
    case "txt":
      return joinParagraphs(segs, which);
    case "txt-times":
      return segs.map((s) => `[${clock(s.start)}] ${who(s)}${line(s, which)}`).join("\n") + "\n";
    case "srt":
      return segs.map((s, i) => `${i + 1}\n${stamp(s.start)} --> ${stamp(s.end)}\n${line(s, which)}\n`).join("\n");
    case "vtt":
      return "WEBVTT\n\n" + segs.map((s) => `${stamp(s.start, ".")} --> ${stamp(s.end, ".")}\n${s.speaker ? `<v ${s.speaker}>` : ""}${line(s, which)}\n`).join("\n");
    case "json":
      return JSON.stringify(
        segs.map(({ start, end, text, speaker, translation }) => ({ start: +start.toFixed(2), end: +end.toFixed(2), ...(speaker ? { speaker } : {}), text, ...(translation ? { translation } : {}) })),
        null,
        2,
      );
    case "doc":
      return wordDoc(segs, which, title);
  }
}

/** Plain text: lines of the same speaker joined into paragraphs, a new paragraph after a long pause. */
function joinParagraphs(segs: Segment[], which: Which): string {
  const out: string[] = [];
  let para: string[] = [];
  let last: Segment | null = null;
  for (const s of segs) {
    const breakHere = last && (s.speaker !== last.speaker || s.start - last.end > 2.5 || para.length >= 6);
    if (breakHere && para.length) {
      out.push((last?.speaker ? `${last.speaker}: ` : "") + para.join(" "));
      para = [];
    }
    para.push(line(s, which).replace(/\n/g, " / "));
    last = s;
  }
  if (para.length) out.push((last?.speaker ? `${last.speaker}: ` : "") + para.join(" "));
  return out.join("\n\n") + "\n";
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** An HTML file Word opens as a document (no library needed). */
function wordDoc(segs: Segment[], which: Which, title: string) {
  const rows = segs
    .map(
      (s) =>
        `<p style="margin:0 0 8pt"><span style="color:#16a34a;font-family:Consolas,monospace;font-size:9pt">${clock(s.start)}</span>&nbsp;&nbsp;${s.speaker ? `<b>${esc(s.speaker)}:</b> ` : ""}${esc(s.text)}${
          which !== "text" && s.translation ? `<br><span style="color:#555">${esc(s.translation)}</span>` : ""
        }</p>`,
    )
    .join("\n");
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>${esc(title)}</title></head><body style="font-family:Calibri,'Noto Sans Tamil',sans-serif;font-size:11pt"><h1 style="font-size:16pt">${esc(title)}</h1>\n${rows}\n<p style="color:#999;font-size:8pt">Made with audiotranslator.codelove.in</p></body></html>`;
}
