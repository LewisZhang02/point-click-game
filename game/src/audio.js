// All sound is synthesised with WebAudio: no files, no network. A slow
// harbour ambience (filtered noise waves under a soft two-chord pad) runs
// beneath small one-shot cues for walking, picking things up, unlocking,
// and the great moment the lamp catches. Everything starts on the first
// click, as browsers require, and M or the Sound button silences it.

export function createAudio() {
  let ctx = null;
  let master = null;
  let ambienceNodes = [];
  let enabled = true;
  let gullTimer = 0;
  let bellTimer = 20;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = enabled ? 0.5 : 0;
      master.connect(ctx.destination);
      startAmbience();
      return true;
    } catch {
      return false;
    }
  }

  function startAmbience() {
    // Waves: looping noise through a slow-breathing lowpass
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.09;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.03;
    lfo.connect(lfoGain);
    lfoGain.connect(waveGain.gain);
    noise.connect(filter);
    filter.connect(waveGain);
    waveGain.connect(master);
    noise.start();
    lfo.start();
    ambienceNodes.push(noise, lfo);

    // A soft pad: two chords breathing against each other, D minor to Bb
    const padGain = ctx.createGain();
    padGain.gain.value = 0.016;
    padGain.connect(master);
    const chords = [[146.83, 220, 293.66], [116.54, 174.61, 233.08]];
    chords.forEach((chord, ci) => {
      chord.forEach((freq) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const g = ctx.createGain();
        g.gain.value = ci === 0 ? 0.6 : 0.0;
        osc.connect(g);
        g.connect(padGain);
        osc.start();
        ambienceNodes.push(osc);
        // Crossfade the chords every eight seconds
        const fade = () => {
          if (!ctx) return;
          const now = ctx.currentTime;
          const target = g.gain.value > 0.3 ? 0.0 : 0.6;
          g.gain.cancelScheduledValues(now);
          g.gain.setValueAtTime(g.gain.value, now);
          g.gain.linearRampToValueAtTime(target, now + 3);
          window.setTimeout(fade, 8000);
        };
        window.setTimeout(fade, 8000 + ci * 120);
      });
    });
  }

  function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slide = 0) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noiseBurst(dur, vol, freq, when = 0) {
    if (!ensure()) return;
    const t0 = ctx.currentTime + when;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
  }

  function gull() {
    tone(1150, 0.16, 'sine', 0.03, 0, -350);
    tone(1250, 0.14, 'sine', 0.025, 0.2, -400);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume();
    },
    setEnabled(on) {
      enabled = on;
      if (master) master.gain.value = on ? 0.5 : 0;
    },
    tick(dt) {
      if (!ctx || !enabled) return;
      gullTimer -= dt;
      if (gullTimer <= 0) {
        gullTimer = 9 + Math.random() * 14;
        gull();
      }
      // A distant harbour bell, tolling the ship in
      bellTimer -= dt;
      if (bellTimer <= 0) {
        bellTimer = 24 + Math.random() * 20;
        tone(392, 1.6, 'sine', 0.035);
        tone(587, 1.1, 'sine', 0.018, 0.02);
      }
    },
    cue(name) {
      if (!enabled) return;
      switch (name) {
        case 'click': tone(660, 0.06, 'triangle', 0.06); break;
        case 'step': noiseBurst(0.05, 0.03, 300); break;
        case 'pickup': tone(523, 0.12, 'sine', 0.1); tone(784, 0.16, 'sine', 0.1, 0.08); break;
        case 'combine': tone(392, 0.1, 'triangle', 0.1); tone(587, 0.14, 'triangle', 0.1, 0.07); break;
        case 'talk': tone(440, 0.08, 'sine', 0.05); break;
        case 'read': noiseBurst(0.18, 0.05, 1800); break;
        case 'door': tone(196, 0.2, 'triangle', 0.08, 0, -60); noiseBurst(0.12, 0.04, 500, 0.05); break;
        case 'locked': tone(160, 0.12, 'square', 0.04); tone(140, 0.12, 'square', 0.04, 0.1); break;
        case 'unlock': tone(220, 0.1, 'square', 0.05); tone(880, 0.18, 'sine', 0.09, 0.12); noiseBurst(0.1, 0.06, 900, 0.05); break;
        case 'fill': noiseBurst(0.5, 0.07, 700); tone(330, 0.3, 'sine', 0.04, 0.1, 120); break;
        case 'gear': noiseBurst(0.3, 0.08, 240); tone(110, 0.4, 'sawtooth', 0.05, 0.05, 40); tone(523, 0.2, 'sine', 0.07, 0.35); break;
        case 'trim': noiseBurst(0.06, 0.09, 3000); noiseBurst(0.06, 0.09, 2800, 0.14); break;
        case 'cat': tone(620, 0.22, 'sine', 0.05, 0, 180); break;
        case 'no': tone(196, 0.14, 'triangle', 0.06); tone(175, 0.16, 'triangle', 0.06, 0.1); break;
        case 'win':
        case 'ignite':
          noiseBurst(0.25, 0.12, 2400);
          tone(523, 0.5, 'sine', 0.1, 0.15);
          tone(659, 0.5, 'sine', 0.1, 0.3);
          tone(784, 0.7, 'sine', 0.11, 0.45);
          tone(1046, 1.1, 'sine', 0.1, 0.6);
          break;
        default: break;
      }
    },
  };
}
