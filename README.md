# Audio Translator — audiotranslator.codelove.in

Free Tamil (and 19 more languages) audio & video to English: text line by line with times, English subtitles, an English voice and the dubbed video. Part of [CodeLove](https://codelove.in). Sister site: [Audio to Text](https://audiototext.codelove.in).

- **Gemini engine**: the visitor's own free Gemini key (localStorage only) returns original + translation per line, `src/lib/engine/gemini.ts`
- **Free engine**: Whisper `translate` task in the browser (transformers.js, WebGPU/WASM), English only, `src/lib/engine/whisper*.ts`
- **English voice**: Kokoro-82M (kokoro-js, q8, WASM) in a worker, `src/lib/engine/tts*.ts`
- **Media**: browser decoder + self-hosted FFmpeg.wasm (`scripts/copy-assets.mjs` copies it into `public/ffmpeg/`), MP3 / dubbed MP4 in `src/lib/engine/media.ts`
- **SEO pages**: `src/lib/landings.ts` (one folder per slug under `src/app/`), sitemap is built from the app folders

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build        # static export to out/
pnpm icons        # regenerate favicon / icons / og-image (run on Windows: uses system fonts)
```

Deploy: push to `main` → GitHub Actions builds and publishes to GitHub Pages (custom domain audiotranslator.codelove.in), then pings IndexNow.
GA4: set `GA_ID` in `src/lib/site.ts`.