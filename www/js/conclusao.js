/* Tela de vitória e finalização do treino */
'use strict';

var victoryTimer = null;

function showVictoryOverlay(themeId, durStr, volumeKg, completedWeek) {
  var el = document.getElementById('victoryOverlay');
  if (!el) return;
  var vq = VICTORY_QUOTES[themeId] || VICTORY_QUOTES['black-clover'];
  el.setAttribute('data-vtheme', themeId);
  var qEl = document.getElementById('victoryQuote');
  var aEl = document.getElementById('victoryAuthor');
  var kEl = document.getElementById('victoryKicker');
  var mEl = document.getElementById('victoryMeta');
  if (kEl) kEl.textContent = completedWeek ? 'SEMANA COMPLETA · NOVOS TEMAS E FRASES' : 'TREINO CONCLUÍDO';
  if (qEl) qEl.textContent = '“' + vq.text + '”';
  if (aEl) aEl.textContent = '— ' + vq.author;
  if (mEl) mEl.textContent = durStr + (volumeKg > 0 ? (' · ' + volumeKg + ' kg levantados') : '');

  el.classList.remove('show');
  void el.offsetWidth;
  el.classList.add('show');
  ManaSFX.victory();
  safeVibrate([0, 60, 50, 120]);
  clearTimeout(victoryTimer);
  victoryTimer = setTimeout(dismissVictory, 2500);
}

var pendingSplitNextDay = false;

function playDimensionSplitToNextDay() {
  var ov = document.getElementById('splitOverlay');
  var topH = document.getElementById('splitTopHalf');
  var botH = document.getElementById('splitBotHalf');
  var curArt = getActiveArtItem();
  var bgCss = (curArt && curArt.dataUrl) ? ('url("' + curArt.dataUrl + '")') : 'none';
  if (topH) topH.style.backgroundImage = bgCss;
  if (botH) botH.style.backgroundImage = bgCss;

  var nextIdx = (state.activeDay + 1) % Math.max(1, state.days.length);
  if (ov) {
    ov.classList.remove('play');
    void ov.offsetWidth;
    ov.classList.add('play');
  }
  ManaSFX.enterZone();
  safeVibrate([0, 30, 60, 30, 70, 95]);
  setTimeout(function () {
    state.activeDay = nextIdx;
    expandedEx = 0;
    saveState();
    applyActiveBackground(false);
    renderWorkout();
    renderTreadmill();
  }, 420);
  setTimeout(function () {
    if (ov) ov.classList.remove('play');
  }, 1260);
}

function dismissVictory() {
  var el = document.getElementById('victoryOverlay');
  if (el) el.classList.remove('show');
  clearTimeout(victoryTimer);
  if (pendingSplitNextDay) {
    pendingSplitNextDay = false;
    setTimeout(playDimensionSplitToNextDay, 120);
  }
}

function isLegDaySession(day) {
  var txt = (String(day.title || '') + ' ' + String(day.subtitle || '')).toLowerCase();
  if (/(perna|inferior|quadr[ií]ceps|posterior|gl[uú]teo|lower)/i.test(txt)) return true;
  var legEx = (day.exercises || []).filter(function (e) {
    return /(agach|leg press|flexora|extensora|stiff|romeno|terra|b[uú]lgaro|p[eé]lvica|panturrilha|abdutora|adutora)/i.test(String(e.name || ''));
  }).length;
  return legEx >= 2;
}

function finishWorkout() {
  var day = state.days[state.activeDay];
  var themeId = getDayThemeId(state.activeDay);
  var todayStr = new Date().toLocaleDateString('pt-BR');
  if (day.completedDate === todayStr) {
    toast('Treino de hoje já concluído!');
    return;
  }
  day.completedDate = todayStr;
  pendingSplitNextDay = true;
  var anyChecked = day.exercises.some(function (e) { return e.sets.some(function (s) { return s.done; }); });
  var volumeKg = 0;
  var prsHit = 0;

  var exWeights = {};
  var summary = day.exercises.map(function (e) {
    var weights = e.sets.map(function (s) { return typeof s.weight === 'number' ? s.weight : e.weight; });
    var repsArr = e.sets.map(function (s) { return s.reps; });
    var maxW = 0;
    // Recordes e gráfico só usam séries feitas e que não sejam aquecimento
    var worked = weights.filter(function (w, idx) {
      return (!anyChecked || e.sets[idx].done) && e.sets[idx].tag !== 'AQ';
    });
    if (worked.length) {
      maxW = Math.max.apply(null, worked);
      if (!e._origSnapshot) exWeights[e.id] = maxW;
      var prevPr = typeof e.prBefore === 'number' ? e.prBefore : (e.prWeight || 0);
      if (prevPr > 0 && maxW > prevPr) prsHit++;
      if (maxW > 0) e.prWeight = Math.max(prevPr, maxW);
    }
    delete e.prBefore;
    var allSameW = weights.every(function (w) { return w === weights[0]; });
    e.sets.forEach(function (s, idx) {
      if ((!anyChecked || s.done) && s.tag !== 'AQ') volumeKg += (weights[idx] * s.reps);
    });
    var recText = allSameW
      ? (weights[0] + 'kg · ' + repsArr.join('-'))
      : e.sets.map(function (s, idx) { return weights[idx] + 'kg×' + s.reps; }).join(' / ');
    if (worked.length) e.lastRecord = { weight: weights[weights.length - 1], reps: repsArr.join('-'), text: recText, date: todayStr };
    return e.name + ': ' + (allSameW ? (weights[0] + 'kg (' + repsArr.join('-') + ')') : recText);
  }).join('\n');

  var durSec = getSessionSec();
  var durStr = fmtClock(durSec);
  var roundedVol = Math.round(volumeKg);
  var legDay = isLegDaySession(day);
  var prBonus = Math.min(45, prsHit * 15);
  var xpEarned = (legDay ? 125 : 100) + prBonus;

  state.history.unshift({
    id: String(Date.now()),
    ts: Date.now(),
    type: 'musculacao',
    date: todayStr,
    title: day.short + ' — ' + day.title,
    duration: durStr,
    volumeKg: roundedVol,
    isLegDay: legDay,
    prsHit: prsHit,
    xpEarned: xpEarned,
    exWeights: exWeights,
    summary: summary
  });
  if (!Array.isArray(state.weekDaysDone)) state.weekDaysDone = [];
  if (state.weekDaysDone.indexOf(state.activeDay) === -1) {
    state.weekDaysDone.push(state.activeDay);
  }
  var completedWeek = state.weekDaysDone.length >= 5;
  if (completedWeek) {
    state.quoteWeek = (state.quoteWeek || 0) + 1;
    state.weekDaysDone = [];
    state.dayThemes = shuffleDayThemes(state.dayThemes);
    xpEarned += 200;
  }
  toast('+' + xpEarned + ' XP' + (legDay ? ' · Perna' : '') + (prsHit ? (' · ' + prsHit + ' PR') : '') + (completedWeek ? ' · Semana!' : ''));

  day.exercises.forEach(function (e) {
    e.sets.forEach(function (s) { s.done = false; });
    if (e._origSnapshot) restoreSwappedExercise(e);
  });
  state.timers.sessionRunning = false;
  state.timers.sessionStartedAt = 0;
  state.timers.sessionAccumSec = 0;
  pushSupabaseSync(true);
  pushRankingEntry(true);
  clearInterval(sessionTimer);
  expandedEx = 0;
  skipRest();
  saveState(); updateSessionUI(); applyActiveBackground(false); renderWorkout(); renderHistory();
  showVictoryOverlay(themeId, durStr, roundedVol, completedWeek);
}
