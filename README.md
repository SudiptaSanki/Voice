# Voice · Reading room

A client-side text-to-speech reader for pages that were not written to be spoken.
Paste an article, upload a document, and the reader cleans the notation first —
LaTeX becomes words, fenced code stays quiet, markdown and citations disappear —
then reads the result with the voices already in your browser.

No account, no backend, no API key, no upload.

## Run it

```bash
npm install
npm run dev
```

Open the local URL Vite prints (usually `http://localhost:5173`).

```bash
npm run build     # type-check and bundle
npm run preview   # serve the production build
```

## What it handles

- **Math** — inline and display LaTeX, fractions, roots, sums, integrals, Greek
  letters, matrices, accents, and common operators. Bare TeX commands in
  uploaded `.tex` files are converted too.
- **Code** — fenced blocks are skipped by default and can be included from the
  Clean-up panel. Inline code keeps its content.
- **Prose markup** — markdown headings, emphasis, links, lists, tables, HTML
  entities, and footnote markers.
- **Noise** — raw URLs, email addresses, citation brackets, emoji, duplicate
  whitespace, and common abbreviations (`e.g.`, `i.e.`, `Dr.`, `p.m.`).
- **Money and units** — `$30` becomes “30 dollars”, `25%` becomes “25 percent”.

The cleaner is a deterministic rule engine in `src/lib/normalize.ts`. It is not
an AI model and it never leaves the page.

## Documents

Paste text, drag a file onto the reader, or use the upload button. Supported:
PDF with selectable text, TXT, Markdown, LaTeX, HTML, CSV, JSON, and LOG.

PDFs are parsed locally with a lazily loaded PDF.js worker; the file is never
sent anywhere. Scanned PDFs without a text layer cannot be read.

The document itself lives in `sessionStorage`, so a reload keeps it and closing
the tab forgets it. Voice, speed, theme, type, and cleanup choices live in
`localStorage`.

## Voices and privacy

Playback uses the browser's Web Speech API. On-device voices synthesize locally.
Some browsers also expose vendor cloud voices; when one of those is selected,
the browser vendor may process the text. The voice card says which kind you have,
and the “How it works” dialog states the same distinction.

## A note on the old backend

The `backend/` directory is the previous Gemini-based chat prototype. The reader
does not call it, and no key is required to run this app. Its virtual environment
and `.env` file are ignored by git.

## Deploy on Vercel

The app is a static Vite build and needs no environment variables.

```bash
npm i -g vercel
vercel --prod
```

Or import [the GitHub repository](https://github.com/SudiptaSanki/Voice) in the
Vercel dashboard. `vercel.json` sets the framework, build command, and output
directory, so every push to `main` can redeploy automatically.

## License

MIT © Sudipta Sanki. See [LICENSE](LICENSE).

