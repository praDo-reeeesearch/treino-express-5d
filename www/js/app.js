/* Logs, novidades e inicialização (carregar por último) */
'use strict';

/* ======================================================================
   ENTRAR NA ZONA
   ====================================================================== */
function enterManaZone() {
  var day = state.days[state.activeDay];
  var ov = document.getElementById('zoneOverlay');
  var ttl = document.getElementById('zoneOverlayTitle');
  if (ttl) ttl.textContent = (day.short + ' · ' + day.title).toUpperCase();
  if (ov) {
    ov.classList.remove('play');
    void ov.offsetWidth;
    ov.classList.add('play');
    setTimeout(function () { ov.classList.remove('play'); }, 1180);
  }
  ManaSFX.slashSplit();
  safeVibrate([0, 45, 35, 90]);
  if (!state.timers.sessionRunning) toggleSessionTimer();
  renderWorkout();
}

/* ======================================================================
   LOGS DE ERRO & DIAGNÓSTICO LOCAL
   ====================================================================== */
var LOGS_KEY = 'manazone_error_logs_v1';

function getAppLogs() {
  try {
    var raw = safeGet(LOGS_KEY);
    if (raw) {
      var arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr;
    }
  } catch (e) {}
  return [];
}

// Evita inundar o Supabase: mesmo erro no máximo 1x/min e até 20 envios por sessão
var LOG_REPEAT_MS = 60000;
var LOG_MAX_REMOTE = 20;
var recentLogs = {};
var remoteLogCount = 0;

function logAppError(kind, msg, extra) {
  try {
    var logKey = String(kind) + '|' + String(msg);
    var nowMs = Date.now();
    if (recentLogs[logKey] && nowMs - recentLogs[logKey] < LOG_REPEAT_MS) return;
    recentLogs[logKey] = nowMs;
    var logs = getAppLogs();
    var entry = {
      t: new Date().toLocaleString('pt-BR'),
      v: APP_VERSION,
      tab: activeTab,
      k: String(kind || 'err'),
      m: String(msg || '').slice(0, 260),
      e: extra ? String(extra).slice(0, 200) : ''
    };
    logs.unshift(entry);
    if (logs.length > 40) logs.length = 40;
    safeSet(LOGS_KEY, JSON.stringify(logs));
    if (remoteLogCount < LOG_MAX_REMOTE && typeof fetch === 'function' && navigator.onLine !== false) {
      remoteLogCount++;
      var cfg = getCloudCfg();
      fetch(cfg.url + '/rest/v1/manazone_logs', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': cfg.anonKey,
          'Authorization': 'Bearer ' + getSupabaseAuthToken()
        },
        body: JSON.stringify([{
          app_version: APP_VERSION,
          user_nick: cfg.displayName || (cfg.userEmail ? cfg.userEmail.split('@')[0] : 'visitante'),
          tab: activeTab,
          kind: entry.k,
          message: entry.m,
          extra: entry.e,
          device_ua: String(navigator.userAgent || '').slice(0, 140)
        }])
      }).catch(function () {});
    }
  } catch (err) {}
}

window.addEventListener('error', function (ev) {
  logAppError('JS', ev.message || 'Erro desconhecido', (ev.filename || '') + ':' + (ev.lineno || 0));
});

window.addEventListener('unhandledrejection', function (ev) {
  var reason = ev && ev.reason ? (ev.reason.message || String(ev.reason)) : 'Promise rejeitada';
  logAppError('ASYNC', reason, '');
});

function openLogsSheet() {
  var logs = getAppLogs();
  var listHtml = logs.length
    ? logs.map(function (l) {
        return '<div style="padding:8px 10px;margin-bottom:6px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid var(--hairline);font-size:11px;line-height:1.4;">' +
          '<div style="color:var(--accent);font-weight:700;">[' + escHtml(l.k) + '] ' + escHtml(l.t) + ' · v' + escHtml(l.v) + ' (' + escHtml(l.tab) + ')</div>' +
          '<div style="color:#ffffff;margin-top:2px;word-break:break-word;">' + escHtml(l.m) + '</div>' +
          (l.e ? '<div style="color:var(--muted);margin-top:2px;font-size:10px;">' + escHtml(l.e) + '</div>' : '') +
          '</div>';
      }).join('')
    : '<div class="empty-state">Nenhum erro registrado até o momento. Tudo rodando limpo!</div>';

  openSheet(
    '<div class="sheet-title">Logs &amp; Diagnóstico</div>' +
    '<div class="sheet-sub">ManaZone v' + APP_VERSION + ' · ' + (navigator.onLine ? 'Online' : 'Offline') + ' · ' + logs.length + ' registro(s)</div>' +
    '<div style="max-height:42vh;overflow-y:auto;margin-bottom:12px;">' + listHtml + '</div>' +
    '<div class="sheet-actions-row" style="margin-top:0;">' +
    '<button class="secondary-btn" onclick="copyAppLogs()">Copiar Logs</button>' +
    '<button class="secondary-btn" onclick="clearAppLogs()">Limpar</button>' +
    '</div>'
  );
}

function copyAppLogs() {
  var txt = JSON.stringify(getAppLogs(), null, 2);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(function () { toast('Logs copiados!'); }).catch(function () { toast('Não foi possível copiar'); });
  } else {
    toast('Clipboard indisponível');
  }
}

function clearAppLogs() {
  safeSet(LOGS_KEY, '[]');
  openLogsSheet();
  toast('Logs limpos');
}

var PATCH_NOTES_DATA = {
  build: 925,
  badge: 'MANAZONE v9.2.5',
  title: 'Poder Desbloqueado — v9.2.5',
  items: [
    { ico: '🔗', title: 'Modo Bi-set nativo', desc: 'Vincule 2 exercícios do dia; ao marcar a série no 1º, o app pula o descanso e abre o 2º automaticamente.' },
    { ico: '⌚', title: 'Huawei Band 10 Pro (BLE + Respostas Rápidas)', desc: 'Conexão aprimorada (inclusive com Gadgetbridge/Huawei Health), BPM + Zona + calorias reais ao vivo e comandos Série, +15s e Pular.' },
    { ico: '🔕', title: 'Descanso sem pausar sua música', desc: 'Notificações silenciosas que vibram no celular e na pulseira sem interromper Spotify ou YouTube Music.' },
    { ico: '⚽', title: 'Temas do Histórico', desc: 'Escolha entre Botafogo, Corinthians e Fortaleza em ⚙ → Visual.' },
    { ico: '🏃', title: 'Cardio & Etapas', desc: 'Barrinha de nível de Pace ao montar etapas, registro automático por etapas e XP balanceado por modalidade.' }
  ]
};

function closePatchNotes() {
  var modal = document.getElementById('patchNotesModal');
  if (modal) {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }
  try { localStorage.setItem('manazone_seen_patch_build', String(APP_BUILD)); } catch (e) {}
}

function maybeShowPatchNotes() {
  try {
    if (APP_BUILD !== PATCH_NOTES_DATA.build) return;
    if (localStorage.getItem('manazone_seen_patch_build') === String(APP_BUILD)) return;
    var modal = document.getElementById('patchNotesModal');
    var titleEl = document.getElementById('patchModalTitle');
    var badgeEl = document.getElementById('patchModalBadge');
    var bodyEl = document.getElementById('patchModalBody');
    if (!modal || !bodyEl) return;
    if (badgeEl) badgeEl.textContent = PATCH_NOTES_DATA.badge;
    if (titleEl) titleEl.textContent = PATCH_NOTES_DATA.title;
    bodyEl.innerHTML = PATCH_NOTES_DATA.items.map(function (it) {
      return '<div class="patch-item"><span class="patch-item-ico">' + it.ico + '</span><div><b>' + it.title + ':</b> ' + it.desc + '</div></div>';
    }).join('');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  } catch (e) {}
}

var introTimer = null;
var introFinished = false;
function dismissIntro() {
  var el = document.getElementById('introOverlay');
  if (!el || el.classList.contains('leaving') || el.classList.contains('gone')) return;
  clearTimeout(introTimer);
  el.classList.add('leaving');
  setTimeout(function () {
    el.classList.add('gone');
    introFinished = true;
    maybeShowPatchNotes();
  }, 660);
}

window.addEventListener('resize', resizeCanvas);
document.addEventListener('visibilitychange', function () {
  if (!document.hidden) {
    updateSessionUI();
    ensureSessionInterval();
    ensureRestInterval();
    if (state.timers.runRunning) tickRunTimer();
    ensureRunInterval();
    syncWakeLock();
  }
});

// Carrega imediatamente as artes locais listadas em www/artes-manifest.js
loadBundledManifestArts();

// Mescla os 144 exercícios do yuhonas/free-exercise-db na biblioteca
if (typeof window !== 'undefined' && window.FREE_EXERCISE_DB) {
  Object.keys(window.FREE_EXERCISE_DB).forEach(function (grp) {
    if (!EXERCISE_LIBRARY[grp]) EXERCISE_LIBRARY[grp] = [];
    var seen = {};
    EXERCISE_LIBRARY[grp].forEach(function (e) { seen[e.name.toLowerCase()] = true; });
    (window.FREE_EXERCISE_DB[grp] || []).forEach(function (it) {
      if (!seen[it.name.toLowerCase()]) {
        EXERCISE_LIBRARY[grp].push(it);
        seen[it.name.toLowerCase()] = true;
      }
    });
  });
}

// Renderização imediata leve (sem competir com a animação da intro)
document.body.classList.toggle('no-fx', state.fxEnabled === false);
resizeCanvas();
initParticles();
initSwipe();
applyActiveBackground(false);
syncAutoRotate();
renderWorkout();
updateSessionUI();
ensureSessionInterval();
ensureRestInterval();
ensureRunInterval();
requestAnimationFrame(animateParticles);

// Pula a intro instantaneamente se já estiver em treino/descanso ou se voltou em até (descanso + 10s / 3 min)
var inActiveGrace = !!(
  state.timers.sessionRunning ||
  getSessionSec() > 0 ||
  getRestRem() > 0 ||
  (state.timers.restEndAt && (Date.now() - state.timers.restEndAt) <= 10000) ||
  (state.lastActiveAt && (Date.now() - state.lastActiveAt) <= 180000)
);
if (inActiveGrace) {
  var iov = document.getElementById('introOverlay');
  if (iov) iov.classList.add('gone');
  introFinished = true;
  setTimeout(maybeShowPatchNotes, 350);
} else {
  // Fecha a intro automaticamente após 2.6s (ou antes se o usuário tocar na tela)
  introTimer = setTimeout(dismissIntro, 2600);
}

document.addEventListener('visibilitychange', function () {
  if (document.hidden) {
    state.lastActiveAt = Date.now();
    saveState();
  }
});

// Adia telas secundárias e IndexedDB para após a intro (zero engasgo na abertura)
setTimeout(function () {
  renderTreadmill();
  renderHistory();
}, 350);
setTimeout(initOptionalIDB, 3100);

// Service Worker Offline-First + sincronização silenciosa de artes na nuvem
if ('serviceWorker' in navigator && /^https?:/.test(window.location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(function () {});
}
if (navigator.onLine) {
  setTimeout(function () { syncCloudArts(true); }, 1800);
  setTimeout(function () { checkOtaUpdate(true); }, 3200);
}
