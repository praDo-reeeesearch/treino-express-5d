/* Treino padrão, estado salvo e IndexedDB */
'use strict';

/* ======================================================================
   DIVISÃO PPLUL EXPRESS 5 DIAS (4 EXERCÍCIOS/DIA)
   ====================================================================== */
var INITIAL_DAYS = [
  {
    id: 0, short: 'Dia 1', title: 'Empurrar', subtitle: 'Peito, Ombro e Tríceps',
    treadmillTip: 'Pós-Empurrar: 15–20 min de corrida leve a moderada (6,5–8,0 km/h) ou caminhada inclinada para gasto calórico extra.',
    exercises: [
      { id: 'd1e1', name: 'Supino inclinado', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 90, step: 2, weight: 20, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd1e2', name: 'Desenvolvimento', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 90, step: 2, weight: 14, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd1e3', name: 'Elevação lateral', minReps: 12, maxReps: 15, restOptions: [60], restSec: 60, step: 1, weight: 8, sets: [{ reps: 12, done: false }, { reps: 12, done: false }, { reps: 12, done: false }] },
      { id: 'd1e4', name: 'Tríceps corda', minReps: 10, maxReps: 12, restOptions: [60], restSec: 60, step: 2.5, weight: 20, sets: [{ reps: 10, done: false }, { reps: 10, done: false }, { reps: 10, done: false }] }
    ]
  },
  {
    id: 1, short: 'Dia 2', title: 'Puxar', subtitle: 'Costas, Post. Ombro e Bíceps',
    treadmillTip: 'Pós-Puxar: 15–25 min de corrida contínua em ritmo confortável (zona 2) mantendo cadência constante.',
    exercises: [
      { id: 'd2e1', name: 'Puxada alta', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 90, step: 2.5, weight: 45, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd2e2', name: 'Remada baixa', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 90, step: 2.5, weight: 40, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd2e3', name: 'Crucifixo inverso / Face pull', minReps: 12, maxReps: 15, restOptions: [60], restSec: 60, step: 1, weight: 15, sets: [{ reps: 12, done: false }, { reps: 12, done: false }, { reps: 12, done: false }] },
      { id: 'd2e4', name: 'Rosca direta', minReps: 10, maxReps: 12, restOptions: [60], restSec: 60, step: 1, weight: 12, sets: [{ reps: 10, done: false }, { reps: 10, done: false }, { reps: 10, done: false }] }
    ]
  },
  {
    id: 2, short: 'Dia 3', title: 'Pernas A', subtitle: 'Quadríceps',
    treadmillTip: 'Dia de Quadríceps: prefira caminhada inclinada leve (5,0–5,8 km/h, inclinação 4%–8%) por 10–15 min sem impacto alto.',
    exercises: [
      { id: 'd3e1', name: 'Agachamento / Leg press', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 120, step: 5, weight: 80, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd3e2', name: 'Cadeira/mesa flexora', minReps: 10, maxReps: 12, restOptions: [60, 90], restSec: 60, step: 2.5, weight: 35, sets: [{ reps: 10, done: false }, { reps: 10, done: false }, { reps: 10, done: false }] },
      { id: 'd3e3', name: 'Cadeira extensora', minReps: 12, maxReps: 15, restOptions: [60, 90], restSec: 60, step: 2.5, weight: 40, sets: [{ reps: 12, done: false }, { reps: 12, done: false }, { reps: 12, done: false }] },
      { id: 'd3e4', name: 'Panturrilha', minReps: 12, maxReps: 15, restOptions: [60], restSec: 60, step: 2.5, weight: 50, sets: [{ reps: 12, done: false }, { reps: 12, done: false }, { reps: 12, done: false }] }
    ]
  },
  {
    id: 3, short: 'Dia 4', title: 'Superiores', subtitle: 'Express Completo',
    treadmillTip: 'Pernas descansadas: excelente dia para HIIT na esteira (ex.: 1 min forte + 1 min caminhada por 12–16 min).',
    exercises: [
      { id: 'd4e1', name: 'Supino reto', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 90, step: 2, weight: 22, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd4e2', name: 'Remada curvada/cavalinho', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 90, step: 2.5, weight: 35, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd4e3', name: 'Elevação lateral', minReps: 12, maxReps: 15, restOptions: [60], restSec: 60, step: 1, weight: 8, sets: [{ reps: 12, done: false }, { reps: 12, done: false }, { reps: 12, done: false }] },
      { id: 'd4e4', name: 'Bi-set Rosca martelo + Tríceps', minReps: 10, maxReps: 12, restOptions: [60], restSec: 60, step: 1, weight: 10, sets: [{ reps: 10, done: false }, { reps: 10, done: false }, { reps: 10, done: false }] }
    ]
  },
  {
    id: 4, short: 'Dia 5', title: 'Pernas B', subtitle: 'Posterior & Core',
    treadmillTip: 'Dia de Posterior: evite tiros máximos; faça 12–15 min de trote leve ou caminhada inclinada para recuperação ativa.',
    exercises: [
      { id: 'd5e1', name: 'Stiff / Terra romeno', minReps: 8, maxReps: 10, restOptions: [120], restSec: 120, step: 5, weight: 40, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd5e2', name: 'Agachamento búlgaro / Leg press', minReps: 8, maxReps: 10, restOptions: [90, 120], restSec: 90, step: 2.5, weight: 16, sets: [{ reps: 8, done: false }, { reps: 8, done: false }, { reps: 8, done: false }] },
      { id: 'd5e3', name: 'Elevação pélvica / Abdutora', minReps: 10, maxReps: 12, restOptions: [60, 90], restSec: 90, step: 5, weight: 60, sets: [{ reps: 10, done: false }, { reps: 10, done: false }, { reps: 10, done: false }] },
      { id: 'd5e4', name: 'Abdominal infra / Prancha', minReps: 12, maxReps: 15, restOptions: [60], restSec: 60, step: 1, weight: 0, sets: [{ reps: 12, done: false }, { reps: 12, done: false }, { reps: 12, done: false }] }
    ]
  }
];

function defaultTimers() {
  return {
    sessionRunning: false,
    sessionStartedAt: 0,
    sessionAccumSec: 0,
    restEndAt: 0,
    restTotalSec: 90,
    runRunning: false,
    runStartedAt: 0,
    runAccumSec: 0
  };
}

function ensureSetWeights(days) {
  if (!Array.isArray(days)) return;
  days.forEach(function (d) {
    if (!d || !Array.isArray(d.exercises)) return;
    d.exercises.forEach(function (ex) {
      if (!ex || !Array.isArray(ex.sets)) return;
      ex.sets.forEach(function (s) {
        if (typeof s.weight !== 'number' || isNaN(s.weight)) s.weight = ex.weight || 0;
      });
    });
  });
}

function defaultState() {
  var days = clone(INITIAL_DAYS);
  ensureSetWeights(days);
  return {
    activeDay: 0,
    activeArtByTheme: {},
    scrimPct: 48,
    uiVersion: 3,
    quoteWeek: 0,
    weekDaysDone: [],
    dayThemes: DAY_THEME_IDS.slice(0, 5),
    disabledThemes: [],
    autoRotate: false,
    fxEnabled: true,
    runTheme: 'kaze',
    hasSwipedOnce: false,
    bodyWeightKg: 75,
    userAge: 25,
    restHr: 60,
    days: days,
    history: [],
    runConfig: { mode: 'livre', targetMin: 15, hiitRunSec: 60, hiitWalkSec: 60 },
    timers: defaultTimers()
  };
}

// Completa campos que faltam em dados salvos por versões antigas (aparelho ou nuvem)
function normalizeState(p) {
  if (!p.activeArtByTheme) p.activeArtByTheme = {};
  if (!p.uiVersion || p.uiVersion < 3) {
    p.scrimPct = 48;
    p.uiVersion = 3;
  } else if (typeof p.scrimPct !== 'number') {
    p.scrimPct = 48;
  }
  if (typeof p.quoteWeek !== 'number') p.quoteWeek = 0;
  if (!Array.isArray(p.weekDaysDone)) p.weekDaysDone = [];
  if (!Array.isArray(p.dayThemes) || !p.dayThemes.length) p.dayThemes = DAY_THEME_IDS.slice(0, 5);
  if (!Array.isArray(p.disabledThemes)) p.disabledThemes = [];
  if (!p.visualStyle) p.visualStyle = 'grimoire';
  if (typeof p.autoRotate !== 'boolean') p.autoRotate = false;
  if (typeof p.fxEnabled !== 'boolean') p.fxEnabled = true;
  if (!p.runConfig) p.runConfig = defaultState().runConfig;
  if (!Array.isArray(p.history)) p.history = [];
  if (!p.timers || typeof p.timers !== 'object') p.timers = defaultTimers();
  if (typeof p.userAge !== 'number') p.userAge = 25;
  if (typeof p.restHr !== 'number') p.restHr = 60;
  ensureSetWeights(p.days);
  return p;
}

function loadState() {
  try {
    var raw = safeGet(STORAGE_KEY);
    if (raw) {
      var p = JSON.parse(raw);
      if (p && Array.isArray(p.days) && p.days.length >= 1) {
        return normalizeState(p);
      }
    }
  } catch (e) {}
  return defaultState();
}

var state = loadState();
var sessionTimer = null;
var restTimer = null;
var runTimer = null, lastHiitPhase = 'forte', mobAlerted = false;
var autoAdvanceTimer = null;
var wakeLockSentinel = null;

function syncWakeLock() {
  var shouldLock = !!(state.timers.runRunning || state.timers.restEndAt > Date.now());
  try {
    if (!navigator || !navigator.wakeLock || typeof navigator.wakeLock.request !== 'function') return;
    if (shouldLock && !wakeLockSentinel && !document.hidden) {
      navigator.wakeLock.request('screen').then(function (sentinel) {
        wakeLockSentinel = sentinel;
        sentinel.addEventListener('release', function () { wakeLockSentinel = null; });
      }).catch(function () {});
    } else if (!shouldLock && wakeLockSentinel) {
      wakeLockSentinel.release().catch(function () {});
      wakeLockSentinel = null;
    }
  } catch (e) {}
}

function getSessionSec() {
  var t = state.timers;
  var live = t.sessionRunning && t.sessionStartedAt ? Math.max(0, Math.floor((Date.now() - t.sessionStartedAt) / 1000)) : 0;
  return (t.sessionAccumSec || 0) + live;
}

function getRestRem() {
  var endAt = state.timers.restEndAt || 0;
  if (!endAt) return 0;
  return Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
}

function getRunElapsed() {
  var t = state.timers;
  var live = t.runRunning && t.runStartedAt ? Math.max(0, Math.floor((Date.now() - t.runStartedAt) / 1000)) : 0;
  return (t.runAccumSec || 0) + live;
}

function saveState() {
  try { safeSet(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
}

/* ======================================================================
   INDEXEDDB OPCIONAL & NÃO-BLOQUEANTE PARA FOTOS IMPORTADAS
   ====================================================================== */
function initOptionalIDB() {
  try {
    if (typeof indexedDB === 'undefined') return;
    var req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = function (e) {
      try {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE, { keyPath: 'themeId' });
        }
      } catch (err) {}
    };
    req.onsuccess = function (e) {
      try {
        dbInstance = e.target.result;
        var tx = dbInstance.transaction(IDB_STORE, 'readonly');
        var getAll = tx.objectStore(IDB_STORE).getAll();
        getAll.onsuccess = function (ev) {
          var rows = ev.target.result || [];
          for (var i = 0; i < rows.length; i++) {
            if (rows[i] && rows[i].themeId && Array.isArray(rows[i].items)) {
              var tId = rows[i].themeId;
              var bundled = (themeGalleries[tId] || []).filter(function (it) { return it.bundled; });
              var imported = rows[i].items.filter(function (it) { return it && !it.bundled; });
              themeGalleries[tId] = bundled.concat(imported);
            }
          }
          applyActiveBackground(false);
        };
      } catch (err) {}
    };
    req.onerror = function () {};
  } catch (e) {}
}

function saveThemeArtsIDB(themeId) {
  try {
    if (!dbInstance) return;
    var importedOnly = (themeGalleries[themeId] || []).filter(function (it) { return it && !it.bundled; });
    var tx = dbInstance.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put({ themeId: themeId, items: importedOnly });
  } catch (e) {}
}
