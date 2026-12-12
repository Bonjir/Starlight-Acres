let ctx, master, noise, muted = false;
let lastStep = -1, lastChoice = -1;
const volume = .45;

export function unlock() {
  if (muted) return;
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    try {
      ctx = new Audio();
      master = ctx.createGain();
      master.gain.value = volume;
      master.connect(ctx.destination);
      noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const samples = noise.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.random() - 1;
    } catch {
      ctx = null;
      return;
    }
  }
  if (ctx.state === 'suspended' || ctx.state === 'interrupted') ctx.resume().catch(() => {});
}

export function setMuted(value) {
  muted = !!value;
  if (!muted) unlock();
  if (ctx) master.gain.setTargetAtTime(muted ? 0 : volume, ctx.currentTime, .01);
}

// Short attacks and an exponential release keep even quick repeated taps soft.
function envelope(t, length, level, attack) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(level, t + attack);
  g.gain.exponentialRampToValueAtTime(.0001, t + length);
  g.connect(master);
  return g;
}
function note(t, hz, len, level, end = hz, wave = 'sine', attack = .008) {
  const osc = ctx.createOscillator();
  osc.type = wave;
  osc.frequency.setValueAtTime(hz, t);
  if (end !== hz) osc.frequency.exponentialRampToValueAtTime(end, t + len * .68);
  osc.connect(envelope(t, len, level, attack));
  osc.start(t);
  osc.stop(t + len);
}
function rustle(t, hz, len, level, attack = .006) {
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
  source.buffer = noise;
  filter.type = 'bandpass';
  filter.frequency.value = hz;
  filter.Q.value = .72;
  source.connect(filter);
  filter.connect(envelope(t, len, level, attack));
  source.start(t, Math.random() * .4);
  source.stop(t + len);
}
function chime(t, notes, gap, len, level) {
  notes.forEach((hz, i) => {
    const at = t + i * gap;
    note(at, hz, len, level, hz, 'sine', .014);
    note(at, hz * 2.005, len * .49, level * .18);
  });
}

function birdCall(t, hz, length, bend) {
  const osc = ctx.createOscillator();
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(hz * bend, t + length * .28);
  osc.frequency.exponentialRampToValueAtTime(hz * .91, t + length * .89);
  osc.connect(envelope(t, length, .031, length * .24));
  osc.start(t);
  osc.stop(t + length);
}

export function sound(name) {
  if (!ctx || muted || ctx.state === 'closed') return;
  const t = ctx.currentTime + .004;
  const pitch = .95 + Math.random() * .1;
  switch (name) {
    case 'bird': {
      const hz = 1570 + Math.random() * 475;
      birdCall(t, hz, .159, 1.34);
      birdCall(t + .171, hz * 1.13, .221, 1.19);
      if (Math.random() < .6) birdCall(t + .399, hz, .122, 1.26);
      break;
    }
    case 'cricket': {
      const gap = .285 + Math.random() * .143;
      const hz = 3670 * pitch;
      for (let i = 0; i < 2; i++) {
        for (let j = 0; j < 4; j++) {
          const at = t + gap * i + .031 * j;
          note(at, hz, .032, j === 0 || j === 3 ? .011 : .017, hz * 1.029, 'sine', .007);
        }
      }
      break;
    }
    case 'choose':
      if (t - lastChoice < .04) return;
      lastChoice = t;
      note(t, 660, .105, .077, 814);
      break;
    case 'open':
      chime(t, [523, 784], .058, .235, .079);
      break;
    case 'error':
      note(t, 279, .125, .086, 250, 'triangle');
      note(t + .089, 217, .192, .082, 195, 'triangle');
      break;
    case 'step':
      if (t - lastStep < .19) return;
      lastStep = t;
      rustle(t, 720 * pitch, .108, .073);
      note(t, 142 * pitch, .099, .043, 77);
      break;
    case 'hoe':
      rustle(t, 1310, .113, .163, .027);
      note(t + .039, 172 * pitch, .206, .211, 61, 'triangle');
      rustle(t + .045, 533, .243, .285);
      break;
    case 'seed':
      rustle(t, 1680, .16, .115);
      note(t, 389 * pitch, .137, .136, 661);
      note(t + .068, 607 * pitch, .127, .076, 880);
      break;
    case 'water':
      rustle(t, 2440, .574, .112, .088);
      for (let i = 0; i < 5; i++) {
        const hz = 423 + Math.random() * 355;
        note(t + .067 * i, hz, .123, .056, hz * 1.83);
      }
      break;
    case 'axe':
      rustle(t, 904, .104, .187);
      note(t, 276 * pitch, .159, .205, 126, 'triangle', .003);
      note(t + .017, 488 * pitch, .115, .071, 338);
      break;
    case 'pick':
      rustle(t, 1635, .122, .148);
      note(t, 249, .123, .147, 109);
      note(t, 1175 * pitch, .307, .076);
      note(t, 1737 * pitch, .213, .036);
      break;
    case 'build':
      for (const i of [0, 1]) {
        note(t + i * .104, 263 - i * 53, .145, .169, 132, 'triangle');
        rustle(t + i * .104, 1103, .116, .126);
      }
      chime(t + .18, [523, 784], .071, .298, .082);
      break;
    case 'harvest':
      rustle(t, 1290, .203, .108);
      chime(t, [523, 659, 880], .063, .356, .111);
      break;
    case 'buy':
      chime(t, [988, 740], .066, .275, .085);
      break;
    case 'sell':
      chime(t, [784, 988, 1175], .054, .365, .087);
      break;
    case 'giant':
      chime(t, [392, 523, 659, 784, 1047, 1319], .108, .682, .118);
      note(t + .413, 262, .875, .105, 262, 'triangle', .067);
      break;
    case 'sleep':
      chime(t, [659, 523, 392, 330, 262], .201, 1.105, .097);
      note(t + .525, 196, 1.326, .079, 196, 'sine', .18);
      break;
  }
}
