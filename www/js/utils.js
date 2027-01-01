/* Utilitários, armazenamento seguro, sons e toast */
'use strict';

var STORAGE_KEY = 'treino_express_5d_stable_v1';
var IDB_NAME = 'TreinoExpress5D_GalleryDB';
var IDB_STORE = 'theme_arts';
var memoryStorage = null;
var dbInstance = null;
var audioCtx = null;
var toastTimer = null;
var autoRotateTimer = null;
var activeTab = 'treino';
var activeSlideSlot = 'A';
var expandedEx = 0;

/* ======================================================================
   UTILITÁRIOS SEGUROS (ZERO RISCO DE CRASH EM IFRAME SANDBOXED)
   ====================================================================== */
function clone(obj) { return JSON.parse(JSON.stringify(obj)); }

function safeGet(key) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage.getItem(key);
  } catch (e) {}
  return memoryStorage;
}

function safeSet(key, val) {
  memoryStorage = val;
  try {
    if (typeof window !== 'undefined' && window.localStorage) window.localStorage.setItem(key, val);
  } catch (e) {}
}

function safeVibrate(pattern) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') navigator.vibrate(pattern);
  } catch (e) {}
}

function getAudioCtx() {
  try {
    if (typeof state !== 'undefined' && state && state.soundEnabled === false) return null;
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') audioCtx.resume().catch(function () {});
    return audioCtx;
  } catch (e) { return null; }
}

var _noiseBuf = null;
function getNoiseBuffer(ctx) {
  if (_noiseBuf && _noiseBuf.sampleRate === ctx.sampleRate) return _noiseBuf;
  var len = Math.floor(ctx.sampleRate * 0.6);
  var buf = ctx.createBuffer(1, len, ctx.sampleRate);
  var data = buf.getChannelData(0);
  for (var i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  _noiseBuf = buf;
  return buf;
}

function sfxTone(ctx, t, freq, endFreq, dur, type, vol) {
  var osc = ctx.createOscillator();
  var g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq && endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol || 0.08, t + Math.min(0.012, dur * 0.25));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function sfxNoiseSweep(ctx, t, fStart, fEnd, dur, q, vol) {
  var src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);
  var flt = ctx.createBiquadFilter();
  flt.type = 'bandpass';
  flt.Q.setValueAtTime(q || 2.5, t);
  flt.frequency.setValueAtTime(fStart, t);
  flt.frequency.exponentialRampToValueAtTime(Math.max(60, fEnd), t + dur);
  var g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol || 0.14, t + Math.min(0.018, dur * 0.2));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(flt);
  flt.connect(g);
  g.connect(ctx.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
}

var _sfxAudioPool = {};
var _sfxBuffers = {};
var _sfxLoading = {};
function playSfxBuffer(ctx, buf, vol) {
  var src = ctx.createBufferSource();
  var g = ctx.createGain();
  src.buffer = buf;
  g.gain.setValueAtTime(typeof vol === 'number' ? vol : 0.40, ctx.currentTime);
  src.connect(g);
  g.connect(ctx.destination);
  src.start(0);
}

// Reproduz MP3 via Web Audio API (AudioBufferSourceNode) para NUNCA roubar Audio Focus
// nem pausar/abaixar Spotify ou YouTube Music no Android!
function playSfxFile(name, vol, fallbackFn) {
  try {
    if (typeof state !== 'undefined' && state && state.soundEnabled === false) return;
    var ctx = getAudioCtx();
    if (!ctx) { if (fallbackFn) fallbackFn(); return; }
    if (_sfxBuffers[name]) {
      playSfxBuffer(ctx, _sfxBuffers[name], vol);
      return;
    }
    if (!_sfxLoading[name]) {
      _sfxLoading[name] = fetch('./sfx/' + name + '.mp3')
        .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.arrayBuffer(); })
        .then(function (ab) { return ctx.decodeAudioData(ab); })
        .then(function (buf) { _sfxBuffers[name] = buf; return buf; })
        .catch(function () { _sfxLoading[name] = null; return null; });
    }
    _sfxLoading[name].then(function (buf) {
      if (buf) playSfxBuffer(ctx, buf, vol);
      else if (fallbackFn) fallbackFn();
    });
  } catch (e) {
    if (fallbackFn) fallbackFn();
  }
}

var ManaSFX = {
  tap: function () {
    var ctx = getAudioCtx(); if (!ctx) return;
    sfxTone(ctx, ctx.currentTime, 320, 140, 0.038, 'sine', 0.045);
  },
  setCheck: function () {
    playSfxFile('check', 0.26, function () {
      var ctx = getAudioCtx(); if (!ctx) return;
      sfxTone(ctx, ctx.currentTime, 660, 990, 0.12, 'triangle', 0.04);
    });
  },
  levelUp: function () {
    playSfxFile('pr', 0.32, function () {
      var ctx = getAudioCtx(); if (!ctx) return;
      sfxTone(ctx, ctx.currentTime, 523, 784, 0.16, 'triangle', 0.045);
    });
  },
  pr: function () {
    playSfxFile('pr', 0.40, function () {
      var ctx = getAudioCtx(); if (!ctx) return;
      sfxTone(ctx, ctx.currentTime, 587, 1174, 0.22, 'triangle', 0.05);
    });
  },
  restDone: function () {
    playSfxFile('rest', 0.50, function () {
      var ctx = getAudioCtx(); if (!ctx) return;
      sfxTone(ctx, ctx.currentTime, 587, 587, 0.30, 'sine', 0.07);
      sfxTone(ctx, ctx.currentTime + 0.16, 880, 880, 0.40, 'sine', 0.07);
    });
  },
  enterZone: function () {
    playSfxFile('zone', 0.38, function () {
      var ctx = getAudioCtx(); if (!ctx) return;
      sfxTone(ctx, ctx.currentTime, 110, 42, 0.40, 'sine', 0.08);
    });
  },
  victory: function () {
    playSfxFile('victory', 0.40, function () {
      var ctx = getAudioCtx(); if (!ctx) return;
      sfxTone(ctx, ctx.currentTime, 523, 1046, 0.35, 'triangle', 0.06);
    });
  },
  slashSplit: function () {
    // 2 cortes diagonais em X + 1 corte vertical metálico de lâmina real
    playSfxFile('slash1', 0.35);
    setTimeout(function () { playSfxFile('slash2', 0.38); }, 150);
    setTimeout(function () { playSfxFile('slash3', 0.42); }, 310);
  },
  cardioStage: function (dir) {
    var ctx = getAudioCtx(); if (!ctx) return;
    var t = ctx.currentTime;
    if (dir === 'down') {
      sfxTone(ctx, t, 784, 784, 0.09, 'sine', 0.05);
      sfxTone(ctx, t + 0.10, 587.33, 587.33, 0.14, 'sine', 0.05);
    } else {
      sfxTone(ctx, t, 659.25, 659.25, 0.09, 'sine', 0.05);
      sfxTone(ctx, t + 0.10, 987.77, 987.77, 0.14, 'sine', 0.055);
    }
  },
  cardioDone: function () {
    playSfxFile('victory', 0.40);
  }
};
window.testManaSound = function () {
  if (state && state.soundEnabled === false) {
    toast('Efeitos sonoros estão desativados');
    return;
  }
  try {
    var a = new Audio('./sfx/slash1.mp3');
    a.volume = 0.35;
    a.onerror = function () {
      var code = a.error ? a.error.code : '?';
      toast('Erro ao carregar ./sfx/slash1.mp3 (code ' + code + ')');
    };
    var p = a.play();
    if (p && typeof p.then === 'function') {
      p.then(function () {
        toast('Som OK! Tocando cortes...');
        setTimeout(function () { playSfxFile('slash2', 0.38); }, 150);
        setTimeout(function () { playSfxFile('slash3', 0.42); }, 310);
      }).catch(function (err) {
        toast('Bloqueado: ' + (err && err.name ? err.name : err));
      });
    }
  } catch (e) {
    toast('Exceção áudio: ' + (e && e.message ? e.message : e));
  }
};

function playBeep(freq, dur, type) {
  var ctx = getAudioCtx(); if (!ctx) return;
  sfxTone(ctx, ctx.currentTime, freq || 660, freq || 660, dur || 0.14, type || 'sine', 0.06);
}

function fmtClock(sec) {
  sec = Math.max(0, Math.floor(sec));
  return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
}

function escHtml(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Só tocam no DOM quando o conteúdo realmente muda (evita recriar botões a cada tique)
function setText(el, txt) {
  if (el && el.textContent !== txt) el.textContent = txt;
}

function setHtml(el, html) {
  if (el && el._lastHtml !== html) { el.innerHTML = html; el._lastHtml = html; }
}

function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
}
