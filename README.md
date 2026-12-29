# Pitch for Songsterr

Unofficial. Not affiliated with or endorsed by Songsterr or YouTube.

A small browser extension that plays the YouTube video on a Songsterr tab
(Orig.) up to 12 semitones higher or lower, without changing its speed.
Experimental: a change on YouTube's or Songsterr's side can break it.

## Install (Chrome)

1. `git clone https://github.com/puttdlc/SongsterrPitch.git`
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the `SongsterrPitch` folder. Keep the folder where it is.
4. Open or reload a tab on Songsterr, switch to **Orig.** and press Play.
5. Click the extension's icon and pick a pitch.

**Update:** run `git pull` in the folder, press the reload button on the
extension in `chrome://extensions`, then reload Songsterr.

**Firefox:** `about:debugging#/runtime/this-firefox` > Load Temporary Add-on >
`manifest.json`. It stays until Firefox restarts.

## Good to know

- It sounds best within 2 or 3 semitones. Further away, drums and vocals get smeared.
- The sound may run slightly behind the cursor.
- The tab itself doesn't change, and Synth isn't affected.
- The pitch stays set for every song until you reset it.
- If the video goes silent or sounds odd, reset the pitch and reload the page.

## Privacy

No data is collected or sent, and the extension makes no network requests. It
saves one setting, the pitch, in the browser's extension storage (which your
browser may sync between your devices). It asks for access to `www.youtube.com`
because the sound is inside YouTube's player, and only runs in players that
Songsterr embeds.

## How it works

`src/video-pitch.js` takes the sound of the embedded player's `<video>` and
plays it through `src/pitch-worklet.js`, which does the shifting. At 0 the
sound is never touched.

## License

[GPL-3.0](LICENSE)
