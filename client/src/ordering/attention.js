// Browser-only helpers that keep the operator's attention at the Service Station.

let audio = null;

// Browsers only allow sound after a user interaction: call this from a click or key press
export const unlockSound = () => {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch { /* no Web Audio: stay silent */ }
};

// Two short rising tones, no audio file needed
export const playNewOrderSound = () => {
  if (!audio || audio.state !== 'running') return;
  [[880, 0], [1320, 0.18]].forEach(([frequency, delay]) => {
    const start = audio.currentTime + delay;
    const tone = audio.createOscillator();
    const gain = audio.createGain();
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.3, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.16);
    tone.connect(gain).connect(audio.destination);
    tone.start(start);
    tone.stop(start + 0.17);
  });
};

// Keeps the screen on while the page is visible; the browser drops the lock when the tab
// is hidden, so it is requested again on return. Silently skipped where unsupported.
export const keepScreenOn = () => {
  if (!('wakeLock' in navigator)) return () => {};
  let lock = null;
  const request = () => {
    if (document.visibilityState !== 'visible') return;
    navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => {});
  };
  request();
  document.addEventListener('visibilitychange', request);
  return () => {
    document.removeEventListener('visibilitychange', request);
    lock?.release().catch(() => {});
  };
};
