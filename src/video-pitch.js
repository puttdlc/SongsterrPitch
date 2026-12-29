/*
 * Pitch for Songsterr: the video's sound
 * Runs inside the YouTube player that Songsterr embeds (Orig.), and in no
 * other YouTube player (manifest.json, include_globs). Plays the video's sound
 * through pitch-worklet.js, `semitones` up or down.
 *
 * At 0 nothing is touched. Once a video's sound has been routed through here
 * that can't be undone until the player reloads, so it only happens when the
 * shifter is loaded and running: if anything fails before, YouTube simply
 * plays as always. Going back to 0 connects the sound straight through.
 */
(() => {
  'use strict';

  const MAX = 12;

  let semitones = 0;
  let context = null;
  let shifter = null;
  let loading = null;
  let video = null;
  let state = 'ready';             // ready | waiting | on | failed, shown by the popup
  const sources = new WeakMap();   // <video> -> its sound (can be taken only once)

  function load() {
    loading ||= (async () => {
      context = new AudioContext({ latencyHint: 'interactive' });
      await context.audioWorklet.addModule(chrome.runtime.getURL('src/pitch-worklet.js'));
      shifter = new AudioWorkletNode(context, 'sc-pitch-shifter', { outputChannelCount: [2] });
      shifter.connect(context.destination);
      context.addEventListener('statechange', update);
    })();
    return loading;
  }

  function apply() {
    if (!video) return;
    let source = sources.get(video);
    if (!source) {
      if (!semitones) return;
      if (context.state !== 'running') {
        state = 'waiting';
        context.resume().catch(() => {});   // (allowed once the page was clicked; comes back through statechange)
        return;
      }
      source = context.createMediaElementSource(video);
      sources.set(video, source);
    }
    // From here the sound depends on the context: keep it awake.
    if (context.state !== 'running') context.resume().catch(() => {});
    shifter.port.postMessage(semitones);
    source.disconnect();
    source.connect(semitones ? shifter : context.destination);
    state = semitones ? 'on' : 'ready';
  }

  async function update() {
    if (!semitones && !loading) return;
    try {
      await load();
      apply();
    } catch (error) {
      state = 'failed';
      console.warn('Pitch for Songsterr:', error);
    }
  }

  function setPitch(value) {
    semitones = Math.max(-MAX, Math.min(MAX, Math.round(Number(value)) || 0));
    return update();
  }

  // (media events don't bubble, but they can be caught on the way down)
  document.addEventListener('playing', (event) => {
    if (!(event.target instanceof HTMLVideoElement)) return;
    video = event.target;
    update();
  }, true);

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes.semitones) setPitch(changes.semitones.newValue);
  });
  chrome.storage.sync.get({ semitones: 0 }).then((stored) => setPitch(stored.semitones));

  // The popup asks how it is going.
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (message === 'state') respond({ state, semitones, playing: Boolean(video && !video.paused) });
  });
})();
