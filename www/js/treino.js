/* Swipe, abas, cronômetros e lista de exercícios */
'use strict';

/* ======================================================================
   NAVEGAÇÃO POR SWIPE LATERAL (TOUCH + MOUSE/POINTER)
   ====================================================================== */
var swipeAnimating = false;
var suppressClickUntil = 0;

function initSwipe() {
  var stage = document.getElementById('workoutSwipeStage');
  var screenEl = document.getElementById('screen-treino');
  if (!stage || !screenEl) return;
  var startX = 0, startY = 0, startTime = 0, tracking = false, lockedX = false;

  screenEl.addEventListener('click', function (e) {
    if (Date.now() < suppressClickUntil) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  function onStart(x, y, target) {
    if (swipeAnimating || activeTab !== 'treino') return;
    if (target && target.closest && target.closest('input, select, textarea, .sheet-panel, .bottom-dock, .top-header')) return;
    startX = x; startY = y; startTime = Date.now(); tracking = true; lockedX = false;
  }
  function onMove(x, y) {
    if (!tracking) return;
    var dx = x - startX, dy = y - startY;
    if (!lockedX && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.1) lockedX = true;
    if (lockedX) {
      var moveX = dx * 0.46;
      var op = Math.max(0.45, 1 - Math.abs(dx) / 300);
      stage.style.transition = 'none';
      stage.style.transform = 'translate3d(' + moveX.toFixed(1) + 'px, 0, 0) scale(' + (1 - Math.min(0.025, Math.abs(dx) / 3600)).toFixed(4) + ')';
      stage.style.opacity = op.toFixed(3);
    }
  }
  function onEnd(x) {
    if (!tracking) return;
    tracking = false;
    var dx = x - startX;
    var dt = Math.max(16, Date.now() - startTime);
    var velocity = Math.abs(dx) / dt;
    if (lockedX) suppressClickUntil = Date.now() + 260;
    if (lockedX && (Math.abs(dx) > 42 || (Math.abs(dx) > 22 && velocity > 0.28))) {
      var dir = dx < 0 ? 1 : -1;
      var nDays = Math.max(1, state.days.length);
      var nextDay = (state.activeDay + dir + nDays) % nDays;
      changeDay(nextDay, dir);
    } else {
      stage.style.transition = 'transform 0.34s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.28s ease';
      stage.style.transform = 'translate3d(0, 0, 0) scale(1)';
      stage.style.opacity = '1';
    }
  }

  screenEl.addEventListener('touchstart', function (e) {
    if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
  }, { passive: true });
  screenEl.addEventListener('touchmove', function (e) {
    if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });
  screenEl.addEventListener('touchend', function (e) {
    if (e.changedTouches.length) onEnd(e.changedTouches[0].clientX);
  }, { passive: true });

  screenEl.addEventListener('mousedown', function (e) { onStart(e.clientX, e.clientY, e.target); });
  window.addEventListener('mousemove', function (e) { if (tracking) onMove(e.clientX, e.clientY); });
  window.addEventListener('mouseup', function (e) { if (tracking) onEnd(e.clientX); });
}

function changeDay(nextIdx, dir) {
  var stage = document.getElementById('workoutSwipeStage');
  swipeAnimating = true;
  document.body.classList.add('swiping');
  state.activeDay = nextIdx;
  state.hasSwipedOnce = true;
  expandedEx = 0;
  saveState();
  safeVibrate(14);
  ManaSFX.tap();

  // Fase 1: desliza o dia atual para fora suavemente enquanto o fundo inicia o crossfade
  applyActiveBackground(true);
  stage.classList.remove('stagger-in');
  stage.style.transition = 'transform 0.16s cubic-bezier(0.32, 0.72, 0, 1), opacity 0.15s ease';
  stage.style.transform = 'translate3d(' + (dir > 0 ? -52 : 52) + 'px, 0, 0) scale(0.975)';
  stage.style.opacity = '0';

  setTimeout(function () {
    renderWorkout();
    renderTreadmill();
    stage.style.setProperty('--enter-x', (dir > 0 ? 22 : -22) + 'px');
    stage.style.transition = 'none';
    stage.style.transform = 'translate3d(' + (dir > 0 ? 36 : -36) + 'px, 0, 0) scale(0.985)';
    stage.style.opacity = '0';
    void stage.offsetWidth;

    // Fase 2: entra o novo dia com curva spring + cascata editorial nos exercícios
    stage.classList.add('stagger-in');
    stage.style.transition = 'transform 0.36s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.32s ease';
    stage.style.transform = 'translate3d(0, 0, 0) scale(1)';
    stage.style.opacity = '1';

    setTimeout(function () {
      swipeAnimating = false;
      document.body.classList.remove('swiping');
    }, 260);
  }, 155);
}

/* ======================================================================
   ABAS & CRONÔMETROS (SESSÃO + DESCANSO)
   ====================================================================== */
function switchTab(tab) {
  activeTab = tab;
  var screens = document.querySelectorAll('.screen');
  for (var i = 0; i < screens.length; i++) screens[i].classList.remove('active');
  var navs = document.querySelectorAll('.nav-btn');
  for (var j = 0; j < navs.length; j++) navs[j].classList.remove('active');
  document.getElementById('screen-' + tab).classList.add('active');
  document.getElementById('nav-' + tab).classList.add('active');
  applyActiveBackground(true);
  if (tab === 'treino') renderWorkout();
  if (tab === 'esteira') renderTreadmill();
  if (tab === 'historico') renderHistory();
}

function updateSessionUI() {
  var sec = getSessionSec();
  var pill = document.getElementById('sessionPill');
  var clk = document.getElementById('sessionClock');
  setText(clk, fmtClock(sec));
  if (pill) {
    pill.classList.toggle('running', !!state.timers.sessionRunning);
    pill.classList.toggle('over', sec >= 2100);
  }
}

function ensureSessionInterval() {
  clearInterval(sessionTimer);
  if (state.timers.sessionRunning) {
    sessionTimer = setInterval(updateSessionUI, 500);
  }
}

function toggleSessionTimer() {
  var t = state.timers;
  if (t.sessionRunning) {
    t.sessionAccumSec = getSessionSec();
    t.sessionRunning = false;
    t.sessionStartedAt = 0;
  } else {
    t.sessionRunning = true;
    t.sessionStartedAt = Date.now();
    t.sessionDay = state.activeDay;
    pushCurrentExerciseBandNotif();
  }
  saveState();
  ensureSessionInterval();
  updateSessionUI();
}

function tickRestTimer(notifyOnFinish) {
  var rem = getRestRem();
  var cap = document.getElementById('restCapsule');
  var clk = document.getElementById('restClock');
  var fill = document.getElementById('restCapFill');
  if (rem > 0) {
    setText(clk, fmtClock(rem));
    if (fill) {
      var total = Math.max(5, state.timers.restTotalSec || rem);
      fill.style.width = Math.max(0, Math.min(100, (rem / total) * 100)).toFixed(1) + '%';
    }
    if (cap) cap.classList.add('show');
    return;
  }
  clearInterval(restTimer);
  var hadRest = !!state.timers.restEndAt;
  state.timers.restEndAt = 0;
  saveState();
  if (cap) cap.classList.remove('show');
  if (hadRest && notifyOnFinish) {
    ManaSFX.restDone();
    safeVibrate([0, 220, 100, 220]);
    toast('Descanso concluído!');
  }
}

function ensureRestInterval() {
  clearInterval(restTimer);
  if (state.timers.restEndAt > Date.now()) {
    tickRestTimer(false);
    restTimer = setInterval(function () { tickRestTimer(true); }, 350);
  } else if (state.timers.restEndAt) {
    tickRestTimer(true);
  }
  syncWakeLock();
}

var REST_NOTIF_ID = 9001;
var restWebNotifTimer = null;

var REST_START_NOTIF_ID = 77702;
var BAND_EX_NOTIF_ID = 77703;
var restChannelReady = false;
var bandActionsReady = false;

function getNextUndoneTarget() {
  var day = state.days && state.days[state.activeDay];
  if (!day || !day.exercises || !day.exercises.length) return null;
  var startIdx = (typeof expandedEx === 'number' && expandedEx >= 0 && expandedEx < day.exercises.length) ? expandedEx : 0;
  for (var off = 0; off < day.exercises.length; off++) {
    var ei = (startIdx + off) % day.exercises.length;
    var ex = day.exercises[ei];
    for (var si = 0; si < ex.sets.length; si++) {
      if (!ex.sets[si].done) return { exIdx: ei, setIdx: si, ex: ex };
    }
  }
  return null;
}

function initBandQuickReplyActions() {
  if (bandActionsReady) return;
  try {
    var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (!LN) return;
    bandActionsReady = true;
    if (typeof LN.registerActionTypes === 'function') {
      LN.registerActionTypes({
        types: [{
          id: 'MANAZONE_BAND_ACTIONS',
          actions: [
            { id: 'reply', title: 'Responder (Série / +15s / Pular)', input: true },
            { id: 'mark_set', title: '✓ Série' },
            { id: 'skip_rest', title: 'Pular' }
          ]
        }]
      }).catch(function () {});
    }
    if (typeof LN.addListener === 'function') {
      LN.addListener('localNotificationActionPerformed', function (ev) {
        try {
          var act = (ev && ev.actionId) ? String(ev.actionId) : '';
          var raw = (ev && ev.inputValue) ? String(ev.inputValue).trim().toLowerCase() : '';
          if (act === 'skip_rest' || raw.indexOf('pular') !== -1 || raw.indexOf('skip') !== -1) {
            skipRest();
            pushCurrentExerciseBandNotif();
          } else if (raw.indexOf('15') !== -1 || raw.indexOf('mais') !== -1) {
            addRestSeconds(15);
          } else if (act === 'mark_set' || raw.indexOf('serie') !== -1 || raw.indexOf('série') !== -1 || raw === 'ok' || raw.indexOf('feito') !== -1) {
            var nxt = getNextUndoneTarget();
            if (nxt) toggleSetDone(nxt.exIdx, nxt.setIdx);
          }
        } catch (e) {}
      });
    }
  } catch (e) {}
}

function pushCurrentExerciseBandNotif() {
  try {
    var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (!LN) return;
    initBandQuickReplyActions();
    var nxt = getNextUndoneTarget();
    var title = nxt ? (nxt.ex.name + ' · ' + nxt.ex.weight + ' kg') : 'Treino completo!';
    var body = nxt
      ? ('Série ' + (nxt.setIdx + 1) + '/' + nxt.ex.sets.length + ' (' + nxt.ex.minReps + '–' + nxt.ex.maxReps + ' reps)')
      : 'Todas as séries concluídas — finalize no app!';
    LN.checkPermissions().then(function (p) {
      if (p && p.display === 'granted') {
        LN.schedule({
          notifications: [{
            id: BAND_EX_NOTIF_ID,
            channelId: 'manazone_rest_exact',
            actionTypeId: 'MANAZONE_BAND_ACTIONS',
            title: title,
            body: body,
            sound: null,
            schedule: { at: new Date(Date.now() + 200), allowWhileIdle: true },
            smallIcon: 'ic_launcher'
          }]
        }).catch(function () {});
      }
    }).catch(function () {});
  } catch (e) {}
}

function scheduleRestNotification(endAtMs) {
  cancelRestNotification();
  initBandQuickReplyActions();
  var delayMs = Math.max(1000, endAtMs - Date.now());
  var totalSec = Math.round(delayMs / 1000);
  var endDate = new Date(endAtMs);
  var endTimeStr = String(endDate.getHours()).padStart(2, '0') + ':' + String(endDate.getMinutes()).padStart(2, '0') + ':' + String(endDate.getSeconds()).padStart(2, '0');
  var nxt = getNextUndoneTarget();
  var nextBody = nxt
    ? (nxt.ex.name + ' · Série ' + (nxt.setIdx + 1) + '/' + nxt.ex.sets.length + ' (' + nxt.ex.weight + ' kg)')
    : 'Hora da próxima série — volte para a Zona.';
  try {
    var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (LN) {
      var initCh = (!restChannelReady && typeof LN.createChannel === 'function')
        ? LN.createChannel({
            id: 'manazone_rest_exact',
            name: 'Descanso ManaZone (Alarme Exato)',
            description: 'Vibra na hora exata mesmo minimizado, sem pausar música',
            importance: 4,
            sound: null,
            vibration: true,
            visibility: 1
          }).then(function () { restChannelReady = true; }).catch(function () {})
        : Promise.resolve();
      initCh.then(function () {
        return LN.checkPermissions();
      }).then(function (p) {
        if (p && p.display !== 'granted') return LN.requestPermissions();
        return p;
      }).then(function (p) {
        if (p && p.display === 'granted') {
          LN.schedule({
            notifications: [
              {
                id: REST_START_NOTIF_ID,
                channelId: 'manazone_rest_exact',
                actionTypeId: 'MANAZONE_BAND_ACTIONS',
                title: '⏱ Descanso: ' + fmtClock(totalSec),
                body: 'Volta às ' + endTimeStr + ' · ' + nextBody,
                sound: null,
                schedule: { at: new Date(Date.now() + 250), allowWhileIdle: true },
                smallIcon: 'ic_launcher'
              },
              {
                id: REST_NOTIF_ID,
                channelId: 'manazone_rest_exact',
                actionTypeId: 'MANAZONE_BAND_ACTIONS',
                title: '⚡ Descanso encerrado!',
                body: nextBody,
                sound: null,
                schedule: { at: endDate, allowWhileIdle: true },
                smallIcon: 'ic_launcher'
              }
            ]
          }).catch(function () {});
        }
      }).catch(function () {});
      return;
    }
    if (typeof Notification !== 'undefined') {
      if (Notification.permission === 'default') Notification.requestPermission().catch(function () {});
      restWebNotifTimer = setTimeout(function () {
        if (Notification.permission === 'granted') {
          try { new Notification('Descanso encerrado!', { body: 'Hora da próxima série — volte para a Zona.' }); } catch (e) {}
        }
      }, delayMs);
    }
  } catch (e) {}
}

function cancelRestNotification() {
  clearTimeout(restWebNotifTimer);
  try {
    var LN = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    if (LN) LN.cancel({ notifications: [{ id: REST_NOTIF_ID }, { id: REST_START_NOTIF_ID }] }).catch(function () {});
  } catch (e) {}
}

function startRest(sec) {
  var s = Math.max(5, sec);
  state.timers.restTotalSec = s;
  state.timers.restEndAt = Date.now() + s * 1000;
  saveState();
  ensureRestInterval();
  scheduleRestNotification(state.timers.restEndAt);
}

function addRestSeconds(delta) {
  var rem = getRestRem();
  var nextRem = Math.max(5, rem + delta);
  state.timers.restTotalSec = Math.max(state.timers.restTotalSec || nextRem, nextRem);
  state.timers.restEndAt = Date.now() + nextRem * 1000;
  saveState();
  ensureRestInterval();
  scheduleRestNotification(state.timers.restEndAt);
}

function skipRest() {
  clearInterval(restTimer);
  state.timers.restEndAt = 0;
  saveState();
  cancelRestNotification();
  var cap = document.getElementById('restCapsule');
  if (cap) cap.classList.remove('show');
  syncWakeLock();
}

/* ======================================================================
   RENDERIZAÇÃO DA ABA TREINO (ACORDEÃO + PROGRESSÃO DUPLA)
   ====================================================================== */
function renderWorkout(popTargetId) {
  var day = state.days[state.activeDay];
  document.getElementById('workoutTitle').textContent = day.short + ' — ' + day.title;
  document.getElementById('workoutSub').textContent = day.subtitle;

  var dashesHtml = '';
  for (var d = 0; d < state.days.length; d++) {
    dashesHtml += '<span class="day-dash' + (d === state.activeDay ? ' active' : '') + '"></span>';
  }
  document.getElementById('dayDashes').innerHTML = dashesHtml;
  document.getElementById('swipeHint').classList.toggle('hidden', state.hasSwipedOnce);

  var doneSets = 0, totalSets = 0;
  day.exercises.forEach(function (ex) {
    ex.sets.forEach(function (s) { totalSets++; if (s.done) doneSets++; });
  });
  var pct = totalSets ? Math.round((doneSets / totalSets) * 100) : 0;
  document.getElementById('workoutProgress').textContent = doneSets + '/' + totalSets;
  var heroRing = document.getElementById('heroRingProg');
  if (heroRing) heroRing.style.strokeDashoffset = String(157.08 * (1 - pct / 100));

  var html = '';
  day.exercises.forEach(function (ex, exIdx) {
    var isExp = expandedEx === exIdx;
    var recText = ex.restOptions.length > 1 ? (ex.restOptions[0] + 's–' + ex.restOptions[1] + 's') : (ex.restOptions[0] + 's');
    var readyDP = ex.sets.every(function (s) { return s.reps >= ex.maxReps; });

    var dotsHtml = '<div class="ex-dots">';
    ex.sets.forEach(function (s) { dotsHtml += '<span class="ex-dot' + (s.done ? ' done' : '') + '"></span>'; });
    dotsHtml += '</div>';

    var setWeights = ex.sets.map(function (s) { return typeof s.weight === 'number' ? s.weight : ex.weight; });
    var minW = Math.min.apply(null, setWeights);
    var maxW = Math.max.apply(null, setWeights);
    var headerWeightTxt = (minW === maxW) ? String(minW) : (minW + '–' + maxW);

    var allDone = ex.sets.every(function (s) { return s.done; });
    var hasBiset = !!(ex.bisetGroup && day.exercises.filter(function (o) { return o.bisetGroup === ex.bisetGroup; }).length >= 2);
    var bisetStyle = hasBiset ? ' style="border-left:3px solid var(--accent);padding-left:10px;"' : '';
    var bisetBadge = hasBiset ? '<span style="display:inline-block;margin-left:6px;padding:1px 6px;border-radius:999px;font-size:9px;font-weight:800;letter-spacing:0.06em;background:color-mix(in srgb, var(--accent) 20%, transparent);color:var(--accent);border:1px solid color-mix(in srgb, var(--accent) 45%, transparent);vertical-align:middle;">BI-SET</span>' : '';
    html += '<div class="ex-item' + (isExp ? ' expanded' : '') + (allDone ? ' all-done' : '') + '"' + bisetStyle + '>';
    html += '<button class="ex-head" onclick="toggleExercise(' + exIdx + ')">';
    html += '<div class="ex-head-left">';
    html += '<div class="ex-name">' + escHtml(ex.name) + (ex.equip ? ' <span style="font-size:11px;font-weight:500;color:var(--accent);">· ' + escHtml(ex.equip) + '</span>' : '') + bisetBadge + '</div>';
    html += '<div class="ex-sub-row"><span>' + ex.sets.length + ' × ' + ex.minReps + '–' + ex.maxReps + '</span><span class="rest-tag">Descanso rec.: ' + recText + '</span></div>';
    if (ex.lastRecord && (ex.lastRecord.text || ex.lastRecord.reps)) {
      var lastTxt = ex.lastRecord.text || (ex.lastRecord.weight + 'kg · ' + ex.lastRecord.reps);
      html += '<div class="ex-last-rec num">Último: ' + escHtml(lastTxt) + '</div>';
    }
    html += '</div>';
    html += '<div class="ex-head-right">';
    html += '<div class="ex-weight-mini num" id="wmini_' + exIdx + '">' + headerWeightTxt + '<span>KG</span></div>';
    html += dotsHtml;
    html += '<svg class="ex-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>';
    html += '</div></button>';

    if (isExp) {
      html += '<div class="ex-body">';
      html += '<div class="ex-tools">';
      if (ex.restOptions.length > 1) {
        html += '<button class="rest-switch-btn" onclick="toggleRestOpt(' + exIdx + ')">Ativo: ' + ex.restSec + 's · Alternar</button>';
      } else {
        html += '<button class="rest-switch-btn" onclick="startRest(' + ex.restSec + ')">Iniciar ' + ex.restSec + 's</button>';
      }
      html += '<div style="display:inline-flex;align-items:center;gap:4px;">';
      html += '<button class="text-action-btn" onclick="openExerciseGuide(' + exIdx + ')"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg><span>Guia</span></button>';
      html += '<button class="text-action-btn" style="' + (hasBiset ? 'color:var(--accent);font-weight:700;' : '') + '" onclick="openBisetSheet(' + exIdx + ')">Bi-set</button>';
      html += '<button class="text-action-btn" onclick="openSwapExerciseSheet(' + exIdx + ')">Trocar</button>';
      html += '<button class="text-action-btn" onclick="openRenameSheet(' + exIdx + ')">Editar</button>';
      html += '</div>';
      html += '</div>';
      if (ex.note && ex.note.trim()) {
        html += '<div class="ex-note-line">Nota: ' + escHtml(ex.note) + '</div>';
      }

      var exVol = ex.sets.reduce(function (acc, st) {
        if (st.tag === 'AQ') return acc;
        var w = typeof st.weight === 'number' ? st.weight : ex.weight;
        return acc + (w * (st.reps || 0));
      }, 0);
      var bio = getExerciseBiomech(ex);
      html += '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0 8px;font-size:10px;color:var(--muted);border-bottom:1px solid var(--hairline);">' +
        '<span>' + escHtml(bio.primary) + (bio.synergists.length ? (' · Sin.: ' + escHtml(bio.synergists.join(', '))) : '') + '</span>' +
        '<span class="num" style="color:#ffffff;font-weight:600;flex-shrink:0;">Vol: ' + Math.round(exVol) + ' kg</span></div>';

      var wId = 'w_' + exIdx;
      html += '<div class="weight-strip">';
      html += '<span class="weight-label">Carga</span>';
      html += '<div class="stepper-fluid">';
      html += '<button class="step-circle num" onclick="adjWeight(' + exIdx + ',' + (-ex.step) + ')">-' + ex.step + '</button>';
      html += '<div class="weight-big clickable num num-glow' + (popTargetId === wId ? ' pop' : '') + '" id="wval_' + exIdx + '" onclick="openPlateCalcSheet(' + exIdx + ')" title="Toque para calcular anilhas por lado">' + ex.weight + '<small>KG</small></div>';
      html += '<button class="step-circle num" onclick="adjWeight(' + exIdx + ',' + ex.step + ')">+' + ex.step + '</button>';
      html += '</div></div>';

      ex.sets.forEach(function (s, sIdx) {
        var sWeight = typeof s.weight === 'number' ? s.weight : ex.weight;
        var rId = 'r_' + exIdx + '_' + sIdx;
        var tagTxt = s.tag || '';
        var tagBadge = tagTxt ? (' <span style="font-size:9px;font-weight:800;padding:1px 4px;border-radius:4px;background:rgba(var(--accent-rgb),0.25);color:var(--accent);">' + tagTxt + '</span>') : '';
        html += '<div class="set-row">';
        html += '<button class="set-idx" style="text-align:left;" onclick="cycleSetTag(' + exIdx + ',' + sIdx + ')" title="Toque para marcar AQ / DS / F">Série ' + (sIdx + 1) + tagBadge + (s.done ? '<span class="set-w-tag num">' + sWeight + ' kg</span>' : '') + '</button>';
        html += '<div class="rep-stepper">';
        html += '<button class="rep-btn" onclick="adjReps(' + exIdx + ',' + sIdx + ',-1)">−</button>';
        html += '<div class="rep-val num' + (popTargetId === rId ? ' pop' : '') + '" id="rval_' + exIdx + '_' + sIdx + '">' + s.reps + '<small>REPS</small></div>';
        html += '<button class="rep-btn" onclick="adjReps(' + exIdx + ',' + sIdx + ',1)">+</button>';
        html += '</div>';
        var doneLabel = s.done
          ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg><span>Feita</span>'
          : 'Concluir';
        html += '<button class="set-check-btn' + (s.done ? ' done' : '') + '" onclick="toggleSetDone(' + exIdx + ',' + sIdx + ')">' + doneLabel + '</button>';
        html += '</div>';
      });

      html += '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:8px;">' +
        '<button class="text-action-btn" style="font-size:11px;color:var(--accent);" onclick="addSetToExercise(' + exIdx + ')">+ Série</button>' +
        (ex.sets.length > 1 ? '<button class="text-action-btn" style="font-size:11px;" onclick="removeSetFromExercise(' + exIdx + ')">− Série</button>' : '') +
        '</div>';

      if (readyDP) {
        var nextW = Number((maxW + ex.step).toFixed(1));
        html += '<button class="dp-strip" onclick="applyDoubleProgression(' + exIdx + ')">';
        html += '<div><div class="dp-title">Meta batida! Subir para ' + nextW + ' kg</div><div class="dp-sub">Toque para aplicar em todas as séries e voltar para ' + ex.minReps + ' reps</div></div>';
        html += '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"></polyline></svg>';
        html += '</button>';
      }

      html += '</div>';
    }
    html += '</div>';
  });

  var exListEl = document.getElementById('exerciseList');
  exListEl.innerHTML = html;
  var zBtn = document.getElementById('enterZoneBtn');
  var finBtn = document.getElementById('finishWorkoutBtn');
  var doneToday = (day.completedDate === new Date().toLocaleDateString('pt-BR'));
  var hasTimer = !!(state.timers.sessionRunning || getSessionSec() > 0);
  var sameZoneDay = (typeof state.timers.sessionDay !== "number" || state.timers.sessionDay === state.activeDay);
  var isZoneActive = !!(doneToday || (hasTimer && sameZoneDay));
  var rstBtn = document.getElementById("resetSessionBtn");
  if (rstBtn) rstBtn.style.display = hasTimer ? "inline-flex" : "none";
  if (zBtn) zBtn.style.display = isZoneActive ? 'none' : 'flex';
  if (exListEl) exListEl.style.display = isZoneActive ? 'block' : 'none';
  if (finBtn) {
    finBtn.style.display = isZoneActive ? 'block' : 'none';
    finBtn.textContent = doneToday ? 'Treino concluído!' : 'Finalizar Treino';
    finBtn.style.background = doneToday ? 'var(--ok)' : '';
    finBtn.style.color = doneToday ? '#041a11' : '';
    finBtn.style.boxShadow = doneToday ? '0 8px 24px rgba(16,185,129,0.35)' : '';
  }
}

function cycleSetTag(exIdx, setIdx) {
  var s = state.days[state.activeDay].exercises[exIdx].sets[setIdx];
  var order = ['', 'AQ', 'DS', 'F'];
  var labels = { '': 'Série Válida', 'AQ': 'Aquecimento (não entra no PR)', 'DS': 'Drop-set', 'F': 'Até a Falha' };
  s.tag = order[(order.indexOf(s.tag || '') + 1) % order.length];
  saveState();
  renderWorkout();
  toast('Série ' + (setIdx + 1) + ': ' + labels[s.tag]);
}

function addSetToExercise(exIdx) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  if (ex.sets.length >= 6) { toast('Máximo de 6 séries'); return; }
  ex.sets.push({ reps: ex.minReps || 10, done: false, weight: ex.weight });
  saveState();
  renderWorkout();
}

function removeSetFromExercise(exIdx) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  if (ex.sets.length <= 1) return;
  ex.sets.pop();
  saveState();
  renderWorkout();
}

function toggleExercise(idx) { expandedEx = (expandedEx === idx) ? -1 : idx; renderWorkout(); }

function toggleRestOpt(exIdx) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  if (ex.restOptions.length > 1) {
    ex.restSec = ex.restOptions.find(function (o) { return o !== ex.restSec; }) || ex.restOptions[0];
    saveState(); renderWorkout(); toast('Descanso ativo: ' + ex.restSec + 's');
  }
}

function pulseEl(el) {
  if (!el) return;
  el.classList.remove('pop');
  void el.offsetWidth;
  el.classList.add('pop');
}

function adjWeight(exIdx, delta) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  ex.weight = Math.max(0, Number((ex.weight + delta).toFixed(1)));
  ex.sets.forEach(function (s) {
    if (!s.done) s.weight = ex.weight;
  });
  saveState();
  var wEl = document.getElementById('wval_' + exIdx);
  var miniEl = document.getElementById('wmini_' + exIdx);
  if (wEl && miniEl) {
    wEl.innerHTML = ex.weight + '<small>KG</small>';
    pulseEl(wEl);
    var setWeights = ex.sets.map(function (s) { return typeof s.weight === 'number' ? s.weight : ex.weight; });
    var minW = Math.min.apply(null, setWeights);
    var maxW = Math.max.apply(null, setWeights);
    miniEl.innerHTML = (minW === maxW ? String(minW) : (minW + '–' + maxW)) + '<span>KG</span>';
  } else {
    renderWorkout('w_' + exIdx);
  }
}

function adjSetWeight(exIdx, setIdx, delta) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  var s = ex.sets[setIdx];
  var cur = typeof s.weight === 'number' ? s.weight : ex.weight;
  s.weight = Math.max(0, Number((cur + delta).toFixed(1)));
  saveState(); renderWorkout('sw_' + exIdx + '_' + setIdx);
}

function adjReps(exIdx, setIdx, delta) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  var wasReady = ex.sets.every(function (st) { return st.reps >= ex.maxReps; });
  var s = ex.sets[setIdx];
  s.reps = Math.max(1, s.reps + delta);
  saveState();
  var nowReady = ex.sets.every(function (st) { return st.reps >= ex.maxReps; });
  var rEl = document.getElementById('rval_' + exIdx + '_' + setIdx);
  if (rEl && wasReady === nowReady) {
    rEl.innerHTML = s.reps + '<small>REPS</small>';
    pulseEl(rEl);
  } else {
    renderWorkout('r_' + exIdx + '_' + setIdx);
  }
}

function toggleSetDone(exIdx, setIdx) {
  var day = state.days[state.activeDay];
  var ex = day.exercises[exIdx];
  var s = ex.sets[setIdx];
  s.done = !s.done;
  if (s.done) {
    s.weight = ex.weight;
    if (s.tag === 'AQ') {
      // Aquecimento não conta como recorde
    } else if (typeof ex.prWeight === 'number' && ex.prWeight > 0 && s.weight > ex.prWeight) {
      if (typeof ex.prBefore !== 'number') ex.prBefore = ex.prWeight; // recorde antes desta sessão
      ex.prWeight = s.weight;
      ManaSFX.pr();
      toast('NOVO PR! ' + s.weight + ' kg em ' + ex.name);
    } else if (typeof ex.prWeight !== 'number' && s.weight > 0) {
      ex.prWeight = s.weight;
    }
    if (!state.timers.sessionRunning) toggleSessionTimer();
    ManaSFX.setCheck();
    safeVibrate(28);

    // Lógica nativa de Bi-set: se o parceiro ainda não fez essa série, vai direto para ele sem descanso
    var bisetPartnerIdx = -1;
    if (ex.bisetGroup) {
      for (var bi = 0; bi < day.exercises.length; bi++) {
        if (bi !== exIdx && day.exercises[bi].bisetGroup === ex.bisetGroup) {
          bisetPartnerIdx = bi;
          break;
        }
      }
    }
    var partnerPendingSet = (bisetPartnerIdx !== -1 && day.exercises[bisetPartnerIdx].sets[setIdx] && !day.exercises[bisetPartnerIdx].sets[setIdx].done);
    if (partnerPendingSet) {
      toast('Bi-set! Direto para ' + day.exercises[bisetPartnerIdx].name + ' (sem descanso)');
      expandedEx = bisetPartnerIdx;
      pushCurrentExerciseBandNotif();
    } else {
      startRest(ex.restSec);
    }

    // Ao finalizar todas as séries do exercício, avança o acordeão para o próximo incompleto
    if (ex.sets.every(function (st) { return st.done; })) {
      var nextIncomplete = -1;
      for (var i = 1; i < day.exercises.length; i++) {
        var candIdx = (exIdx + i) % day.exercises.length;
        if (day.exercises[candIdx].sets.some(function (st) { return !st.done; })) {
          nextIncomplete = candIdx;
          break;
        }
      }
      if (nextIncomplete !== -1 && nextIncomplete !== exIdx) {
        clearTimeout(autoAdvanceTimer);
        autoAdvanceTimer = setTimeout(function () {
          if (expandedEx === exIdx) {
            expandedEx = nextIncomplete;
            renderWorkout();
          }
        }, 450);
      }
    }
  } else if (typeof ex.prBefore === 'number') {
    // Desmarcou a série: desfaz o recorde que dependia dela
    ex.prWeight = ex.sets.reduce(function (m, st) {
      return (st.done && st.tag !== 'AQ') ? Math.max(m, Number(st.weight) || 0) : m;
    }, ex.prBefore);
    if (ex.prWeight === ex.prBefore) delete ex.prBefore;
  }
  saveState(); renderWorkout();
}

function applyDoubleProgression(exIdx) {
  var ex = state.days[state.activeDay].exercises[exIdx];
  var maxW = Math.max.apply(null, ex.sets.map(function (s) { return typeof s.weight === 'number' ? s.weight : ex.weight; }));
  ex.weight = Number((maxW + ex.step).toFixed(1));
  ex.sets.forEach(function (s) { s.weight = ex.weight; s.reps = ex.minReps; s.done = false; });
  saveState(); renderWorkout('w_' + exIdx);
  ManaSFX.levelUp();
  toast('Carga atualizada para ' + ex.weight + ' kg!');
}

var EXERCISE_GUIDES = {
  d1e1: { anim: 'press', muscles: ['Peitoral Superior', 'Ombro Anterior', 'Tríceps'], steps: ['Ajuste o banco entre 30° e 45°, pés firmes no chão e escápulas retraídas.', 'Desça a barra ou halteres controlando por 2–3s até a linha superior do peito.', 'Empurre de volta mantendo os cotovelos a ~45° do tronco (sem abrir demais).'], tip: 'Respiração: inspire na descida, solte o ar ao empurrar. Evite tirar os ombros do banco.' },
  d1e2: { anim: 'ohp', muscles: ['Deltoide Anterior', 'Deltoide Lateral', 'Tríceps'], steps: ['Sente com o tronco firme e abdômen contraído, segurando os halteres na altura das orelhas.', 'Empurre para cima até quase estender totalmente os cotovelos.', 'Desça devagar mantendo os punhos alinhados acima dos cotovelos.'], tip: 'Evite arquear demais a lombar; mantenha os cotovelos levemente à frente do tronco.' },
  d1e3: { anim: 'lat', muscles: ['Deltoide Lateral'], steps: ['Com leve flexão nos cotovelos, eleve os halteres lateralmente até a linha dos ombros.', 'Pense em levar os cotovelos para fora (não para trás) e segure 1s no topo.', 'Desça controlando sem deixar o peso despencar.'], tip: 'Evite balançar o tronco ou encolher o trapézio — prefira carga controlada.' },
  d1e4: { anim: 'pull', muscles: ['Tríceps Braquial'], steps: ['Incline levemente o tronco, trave os cotovelos colados às costelas.', 'Estenda os braços até o final abrindo a corda na base para contrair o tríceps.', 'Retorne devagar até ~90° sem mover os ombros.'], tip: 'O único movimento deve acontecer na articulação do cotovelo.' },
  d2e1: { anim: 'pull', muscles: ['Grande Dorsal', 'Bíceps', 'Romboides'], steps: ['Segure a barra um pouco além da largura dos ombros com o peito aberto.', 'Puxe os cotovelos para baixo e para o centro até a barra chegar na altura do queixo/clavícula.', 'Suba controlando até alongar bem as dorsais no topo.'], tip: 'Evite jogar o tronco muito para trás; puxe com os cotovelos, não com os punhos.' },
  d2e2: { anim: 'row', muscles: ['Costas Média', 'Dorsal', 'Bíceps'], steps: ['Mantenha a coluna neutra e o peito aberto no puxador baixo.', 'Puxe o triângulo em direção ao umbigo esmagando as escápulas por 1s.', 'Estenda os braços controlando na volta sem arredondar a lombar.'], tip: 'Evite usar impulso da lombar para puxar a carga.' },
  d2e3: { anim: 'row', muscles: ['Deltoide Posterior', 'Trapézio Médio'], steps: ['Ajuste a polia na altura do rosto (face pull) ou incline o tronco no crucifixo inverso.', 'Puxe a corda em direção à testa abrindo os cotovelos para fora.', 'Segure 1s contraindo a parte de trás dos ombros e volte devagar.'], tip: 'Priorize controle e rotação externa — carga excessiva rouba o trabalho do posterior.' },
  d2e4: { anim: 'curl', muscles: ['Bíceps Braquial', 'Antebraço'], steps: ['Cotovelos fixos ao lado do corpo, postura firme e abdômen travado.', 'Flexione os braços subindo a carga sem jogar os cotovelos para frente.', 'Desça devagar (2–3s) até quase estender totalmente.'], tip: 'Evite balançar a lombar para iniciar a subida.' },
  d3e1: { anim: 'squat', muscles: ['Quadríceps', 'Glúteos', 'Core'], steps: ['Pés na largura dos ombros (pontas levemente abertas), coluna neutra e peito alto.', 'Desça controlando até as coxas ficarem paralelas ou abaixo (sem tirar o calcanhar).', 'Empurre o chão com o pé inteiro mantendo os joelhos alinhados com os pés.'], tip: 'No Leg Press, não trave os joelhos no topo nem deixe a lombar sair do encosto.' },
  d3e2: { anim: 'legext', muscles: ['Posterior de Coxa'], steps: ['Alinhe o eixo do joelho com o eixo da máquina e trave o quadril no banco.', 'Flexione os joelhos puxando o rolo com controle até o máximo da contração.', 'Retorne devagar segurando a fase excêntrica.'], tip: 'Evite levantar o quadril do banco durante a força.' },
  d3e3: { anim: 'legext', muscles: ['Quadríceps'], steps: ['Ajuste o encosto para o joelho ficar alinhado ao eixo da máquina.', 'Estenda as pernas completamente e segure 1s no topo contraindo o quadríceps.', 'Desça controlando sem bater as placas no final.'], tip: 'Mantenha o quadril colado ao assento e evite dar trancos.' },
  d3e4: { anim: 'calf', muscles: ['Panturrilha (Gastrocnêmio / Sóleo)'], steps: ['Apoie a ponta dos pés na plataforma e desça o calcanhar ao máximo para alongar.', 'Suba até a ponta máxima dos pés e segure 1s no topo.', 'Desça devagar por 2–3s evitando quicar no fundo.'], tip: 'Amplitude completa + pausa no alongamento valem mais do que carga alta.' },
  d4e1: { anim: 'press', muscles: ['Peitoral Médio', 'Ombro Anterior', 'Tríceps'], steps: ['Deite com os pés firmes no chão, escápulas fechadas e leve arco natural na lombar.', 'Desça a barra/halteres até a linha média do peito com cotovelos a ~45°.', 'Empurre de volta com firmeza mantendo o controle.'], tip: 'Não quique a barra no peito.' },
  d4e2: { anim: 'row', muscles: ['Dorsal', 'Trapézio', 'Romboides'], steps: ['Incline o tronco com coluna reta e joelhos levemente flexionados.', 'Puxe a barra em direção à parte baixa do abdômen aproximando as escápulas.', 'Desça controlando sem perder a postura da lombar.'], tip: 'Mantenha o pescoço alinhado à coluna (olhe para o chão à frente).' },
  d4e3: { anim: 'lat', muscles: ['Deltoide Lateral'], steps: ['Eleve os halteres lateralmente com cotovelos levemente dobrados até a altura dos ombros.', 'Segure 1s no topo e desça controlando sem soltar o peso.', 'Mantenha o tronco estável durante toda a série.'], tip: 'Evite subir os ombros em direção às orelhas.' },
  d4e4: { anim: 'curl', muscles: ['Bíceps', 'Braquial', 'Tríceps'], steps: ['Faça primeiro a rosca martelo (pegada neutra, polegares para cima) com cotovelos fixos.', 'Sem descansar, passe direto para o tríceps mantendo boa amplitude.', 'Só inicie o descanso após completar os dois exercícios.'], tip: 'Mantenha a técnica limpa mesmo com a fadiga do bi-set.' },
  d5e1: { anim: 'hinge', muscles: ['Posterior de Coxa', 'Glúteos', 'Lombar'], steps: ['Joelhos levemente destravados, coluna totalmente reta e barra rente às coxas.', 'Empurre o quadril para trás descendo a barra até sentir alongar bem o posterior.', 'Suba contraindo glúteos e posterior sem hiperestender a lombar no topo.'], tip: 'O movimento é de dobradiça no quadril — nunca arredonde as costas.' },
  d5e2: { anim: 'squat', muscles: ['Quadríceps', 'Glúteos'], steps: ['Apoie o peito do pé traseiro no banco e dê um passo firme à frente.', 'Desça o joelho de trás em direção ao chão mantendo o tronco levemente inclinado.', 'Empurre o chão pelo calcanhar da perna da frente para subir.'], tip: 'Mantenha o joelho da frente alinhado com a ponta do pé.' },
  d5e3: { anim: 'hip', muscles: ['Glúteo Máximo', 'Glúteo Médio'], steps: ['Apoie a parte inferior das escápulas no banco e pés firmes no chão.', 'Empurre o quadril para cima até alinhar ombros, quadril e joelhos, segurando 1s.', 'Desça controlando mantendo o queixo levemente recolhido.'], tip: 'Evite arquear a lombar no topo — foque na contração dos glúteos.' },
  d5e4: { anim: 'core', muscles: ['Abdômen', 'Core'], steps: ['Deitado (infra), pressione a lombar contra o chão e eleve as pernas controlando o quadril.', 'Na prancha, alinhe cabeça, tronco e quadril contraindo abdômen e glúteos.', 'Mantenha respiração contínua sem prender o ar.'], tip: 'Qualidade de contração vale mais que velocidade.' }
};

function openBisetSheet(exIdx) {
  var day = state.days[state.activeDay];
  var ex = day && day.exercises[exIdx];
  if (!ex) return;
  var curPartner = null;
  if (ex.bisetGroup) {
    day.exercises.forEach(function (o, i) {
      if (i !== exIdx && o.bisetGroup === ex.bisetGroup) curPartner = o;
    });
  }
  var html = '<div class="sheet-title">Configurar Bi-set</div>';
  if (curPartner) {
    html += '<div class="sheet-sub" style="margin-top:0;margin-bottom:12px;">Vinculado a <b style="color:var(--accent);">' + escHtml(curPartner.name) + '</b>. Ao marcar uma série, o app pula o descanso e abre direto o parceiro; o descanso só dispara após os dois.</div>';
    html += '<button class="secondary-btn" style="color:var(--danger);margin-bottom:10px;" onclick="unlinkBiset(' + exIdx + ')">Desvincular Bi-set</button>';
  } else {
    html += '<div class="sheet-sub" style="margin-top:0;margin-bottom:12px;">Escolha o exercício parceiro para fazer em Bi-set com <b style="color:#ffffff;">' + escHtml(ex.name) + '</b>:</div>';
  }
  var others = [];
  day.exercises.forEach(function (o, i) {
    if (i === exIdx) return;
    others.push(
      '<button class="lib-item" onclick="linkBiset(' + exIdx + ',' + i + ')">' +
      '<div><div class="lib-item-name">' + escHtml(o.name) + '</div><div class="lib-item-meta">' + (o.equip ? escHtml(o.equip) + ' · ' : '') + o.sets.length + ' séries</div></div>' +
      '<span style="font-size:11px;color:var(--accent);font-weight:700;">Vincular</span>' +
      '</button>'
    );
  });
  html += others.length ? others.join('') : '<div style="padding:12px;color:var(--muted);font-size:12px;">Adicione outro exercício neste dia para montar um Bi-set.</div>';
  openSheet(html);
}

function linkBiset(exIdx, partnerIdx) {
  var day = state.days[state.activeDay];
  if (!day || !day.exercises[exIdx] || !day.exercises[partnerIdx]) return;
  var ex = day.exercises[exIdx];
  var partner = day.exercises[partnerIdx];
  // Remove vínculos antigos de ambos
  var oldA = ex.bisetGroup, oldB = partner.bisetGroup;
  day.exercises.forEach(function (o) {
    if ((oldA && o.bisetGroup === oldA) || (oldB && o.bisetGroup === oldB)) delete o.bisetGroup;
  });
  var gid = 'bs_' + Date.now();
  ex.bisetGroup = gid;
  partner.bisetGroup = gid;
  // Move o parceiro para ficar logo abaixo do primeiro exercício
  if (partnerIdx !== exIdx + 1) {
    day.exercises.splice(partnerIdx, 1);
    var newExIdx = day.exercises.indexOf(ex);
    day.exercises.splice(newExIdx + 1, 0, partner);
    expandedEx = newExIdx;
  }
  saveState();
  closeSheet();
  renderWorkout();
  toast('Bi-set criado: ' + ex.name + ' + ' + partner.name);
}

function unlinkBiset(exIdx) {
  var day = state.days[state.activeDay];
  var ex = day && day.exercises[exIdx];
  if (!ex || !ex.bisetGroup) return;
  var gid = ex.bisetGroup;
  day.exercises.forEach(function (o) {
    if (o.bisetGroup === gid) delete o.bisetGroup;
  });
  saveState();
  closeSheet();
  renderWorkout();
  toast('Bi-set desvinculado');
}

window.openBisetSheet = openBisetSheet;
window.linkBiset = linkBiset;
window.unlinkBiset = unlinkBiset;


function resetSessionTimer() {
  clearInterval(sessionTimer);
  state.timers.sessionRunning = false;
  state.timers.sessionStartedAt = 0;
  state.timers.sessionAccumSec = 0;
  state.timers.sessionDay = null;
  if (typeof skipRest === 'function') skipRest();
  saveState();
  updateSessionUI();
  renderWorkout();
  toast('Você saiu da Zona — cronômetro zerado.');
}
window.resetSessionTimer = resetSessionTimer;
