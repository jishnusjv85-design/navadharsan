# Background music

Drop the site's theme track here as `theme.mp3` (the path is set in
`TROUPE_INFO.backgroundMusic` in `src/data/troupeSeed.ts`).

- Plays softly (fades in) on the visitor's first click, tap or key press;
  browsers block audio before that.
- Loops. The sound toggle (bottom-left) remembers on/off per visitor.
- If the file is missing, the toggle stays hidden and nothing plays.
- Tip: export at 128 kbps MP3, ideally a clean loop of 1–3 minutes, so it
  loads fast on mobile data.
