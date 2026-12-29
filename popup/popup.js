/*
 * Pitch for Songsterr: popup
 * Saves the pitch. src/video-pitch.js picks the change up by itself, and is
 * only asked how it is going, for the status line.
 */
(() => {
  'use strict';

  const MAX = 12;
  const STATUS_MS = 700;
  const STATES = {
    ready: 'Ready.',
    waiting: 'Click on the Songsterr page once to let the sound start.',
    on: 'Playing at the new pitch.',
    failed: 'Couldn\u2019t change the pitch. The video plays as usual; try reloading the page.'
  };

  const byId = (id) => document.getElementById(id);
  const steps = document.querySelectorAll('[data-step]');
  let semitones = 0;

  byId('version').textContent = `V${chrome.runtime.getManifest().version}`;

  function render() {
    const sign = semitones > 0 ? '+' : semitones < 0 ? '\u2212' : '';
    byId('value').textContent = sign + Math.abs(semitones);
    byId('value').classList.toggle('shifted', semitones !== 0);
    byId('reset').disabled = !semitones;
    for (const button of steps) button.disabled = Math.abs(semitones + Number(button.dataset.step)) > MAX;
  }

  function save(value) {
    semitones = value;
    render();
    chrome.storage.sync.set({ semitones });
  }

  // Only the YouTube player on a Songsterr tab answers.
  async function showStatus() {
    let text = 'Open a tab on Songsterr and switch to Orig. Reload the page if it was already open.';
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      const answer = await chrome.tabs.sendMessage(tab.id, 'state');
      if (answer) text = answer.playing || answer.state === 'failed' ? STATES[answer.state] : 'Press Play on Songsterr.';
    } catch (_) { /* nobody there */ }
    if (byId('status').textContent !== text) byId('status').textContent = text;
  }

  for (const button of steps) {
    button.addEventListener('click', () => save(semitones + Number(button.dataset.step)));
  }
  byId('reset').addEventListener('click', () => save(0));

  chrome.storage.sync.get({ semitones: 0 }).then((stored) => {
    semitones = stored.semitones;
    render();
  });
  showStatus();
  setInterval(showStatus, STATUS_MS);
})();
