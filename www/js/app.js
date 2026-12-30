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
  build: 921,
  badge: 'MANAZONE v9.2.1',
  title: 'Poder Desbloqueado — v9.2.1',
  items: [
    { ico: '🔊', title: 'Sons de Anime & RPG', desc: 'Novos efeitos sonoros reais de lâminas nos cortes, energia no Entrar na Zona, sino de descanso, vitória e opção de silenciar em Visual.' },
    { ico: '🎙️', title: 'Montagem por Voz (pt-BR)', desc: 'Microfone integrado no ManaSensei, no Treino por Etapas do Cardio e na Busca de Exercícios.' },
    { ico: '📏', title: 'Distância por Tempo + Pace nas Etapas', desc: 'Cálculo em tempo real e preenchimento automático ao salvar para Corrida, Bicicleta e Elíptico.' },
    { ico: '⚡', title: 'Entrar na Zona (novas animações)', desc: 'Novo botão principal para iniciar o treino antes de liberar os exercícios.' },
    { ico: '⚔️', title: 'Transição de Dia Concluído', desc: 'Tempo reduzido de tela de vitória (2,5s) seguido de novas animações de cortes revelando o próximo dia.' },
    { ico: '🧬', title: 'Base de 200+ Exercícios & Sinergia', desc: 'Fotos reais de execução, músculo primário, sinergistas, equipamentos padronizados (Halter, Barra, Máquina, Polia) e Mapa de Sinergia do Dia.' },
    { ico: '🔁', title: 'Substituição Inteligente (Trocar)', desc: 'Máquina ocupada? Sugestões equivalentes por sinergia com opção Só hoje ou Fixo.' },
    { ico: '📅', title: 'Treinos de 1 a 7 Dias', desc: 'Adicione ou remova dias de treino livremente conforme a sua rotina.' },
    { ico: '🎲', title: 'Embaralhar Visuais', desc: 'Novo botão em Visual para sortear aleatoriamente os temas dos dias de treino em 1 toque.' },
    { ico: '🔔', title: 'Notificação de Descanso & Zero Espera', desc: 'Alerta nativo quando o descanso termina e abertura direta sem repetir a intro durante o treino.' },
    { ico: '🏆', title: 'Grandes Jogos Mágicos', desc: 'Correção na atualização imediata do ranking.' }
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
