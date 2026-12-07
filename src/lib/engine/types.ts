/** One line of the transcript: what was said between `start` and `end` (seconds from the start of the file). */
export type Segment = {
  id: string;
  start: number;
  end: number;
  text: string;
  speaker?: string;
  /** The same line in the target language (translation mode only). */
  translation?: string;
};

export type Engine = "free" | "gemini";

export type Progress = { pct: number; stage: string };

let n = 0;
export const segId = () => `s${Date.now().toString(36)}${(n++).toString(36)}`;
