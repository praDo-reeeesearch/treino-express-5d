/* Cores, fundo, configurações visuais e partículas */
'use strict';

/* ======================================================================
   EXTRAÇÃO DE COR VIBRANTE DOMINANTE (OFFSCREEN CANVAS)
   ====================================================================== */
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  var max = Math.max(r, g, b), min = Math.min(r, g, b);
  var h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    var d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h /= 6;
  }
  return [h, s, l];
}

function hslToRgb(h, s, l) {
  var r, g, b;
  if (s === 0) { r = g = b = l; }
  else {
    var hue2rgb = function (p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

function extractVibrantColor(img, fallbackTheme) {
  try {
    var c = document.createElement('canvas');
    var sz = 36;
    c.width = sz; c.height = sz;
    var ctx = c.getContext('2d');
    ctx.drawImage(img, 0, 0, sz, sz);
    var data = ctx.getImageData(0, 0, sz, sz).data;
    var bestScore = -1, bestR = 239, bestG = 68, bestB = 68;
    for (var i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 180) continue;
      var hsl = rgbToHsl(data[i], data[i + 1], data[i + 2]);
      if (hsl[2] < 0.14 || hsl[2] > 0.90) continue;
      var score = hsl[1] * 2.2 + (1 - Math.abs(hsl[2] - 0.54));
      if (score > bestScore) { bestScore = score; bestR = data[i]; bestG = data[i + 1]; bestB = data[i + 2]; }
    }
    var fHsl = rgbToHsl(bestR, bestG, bestB);
    var adjS = fHsl[1] < 0.12 ? fHsl[1] : Math.max(0.58, Math.min(0.92, fHsl[1] * 1.15));
    var adjL = Math.max(0.54, Math.min(0.68, fHsl[2]));
    var rgb = hslToRgb(fHsl[0], adjS, adjL);
    var hex = '#' + rgb.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join('');
    var yiq = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000;
    return { accent: hex, rgb: rgb[0] + ', ' + rgb[1] + ', ' + rgb[2], text: yiq >= 165 ? '#09090b' : '#ffffff' };
  } catch (e) {
    return { accent: fallbackTheme.accent, rgb: fallbackTheme.rgb, text: fallbackTheme.text };
  }
}

/* ======================================================================
   TEMA ATIVO, CROSSFADE 0.9s & SCRIM
   ====================================================================== */
function getEnabledDayThemes() {
  var disabled = (state && Array.isArray(state.disabledThemes)) ? state.disabledThemes : [];
  var enabled = DAY_THEME_IDS.filter(function (id) { return disabled.indexOf(id) === -1; });
  return enabled.length ? enabled : ['black-clover'];
}

function shuffleDayThemes(prev) {
  var enabled = getEnabledDayThemes();
  var base = [];
  var nDays = Math.max(5, (state && state.days || []).length);
  for (var k = 0; k < nDays; k++) base.push(enabled[k % enabled.length]);
  var arr = base.slice();
  if (enabled.length > 1) {
    for (var tries = 0; tries < 6; tries++) {
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
      }
      if (!Array.isArray(prev) || arr.some(function (t, idx) { return t !== prev[idx]; })) break;
    }
  }
  return arr;
}

function getDayThemeId(dayIdx) {
  var enabled = getEnabledDayThemes();
  var list = (state && Array.isArray(state.dayThemes)) ? state.dayThemes : DAY_THEME_IDS;
  var candidate = list[dayIdx] || DAY_THEME_IDS[dayIdx] || enabled[0];
  if (enabled.indexOf(candidate) === -1) return enabled[dayIdx % enabled.length];
  return candidate;
}

function toggleThemeEnabled(themeId) {
  if (!Array.isArray(state.disabledThemes)) state.disabledThemes = [];
  var idx = state.disabledThemes.indexOf(themeId);
  if (idx === -1) {
    if (getEnabledDayThemes().length <= 1) {
      toast('Mantenha pelo menos 1 tema ativo');
      return;
    }
    state.disabledThemes.push(themeId);
  } else {
    state.disabledThemes.splice(idx, 1);
  }
  state.dayThemes = shuffleDayThemes(state.dayThemes);
  saveState();
  applyActiveBackground(true);
  openSettingsSheet();
}

var activeSettingsTab = 'treino';

function settingRowHtml(title, sub, onclickJs, accent) {
  return '<button onclick="' + onclickJs + '" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;margin-bottom:8px;border-radius:14px;text-align:left;background:' +
    (accent ? 'rgba(var(--accent-rgb),0.16)' : 'rgba(255,255,255,0.05)') +
    ';border:1px solid ' + (accent ? 'rgba(var(--accent-rgb),0.55)' : 'var(--hairline)') + ';">' +
    '<div style="min-width:0;flex:1;">' +
    '<div style="font-size:13px;font-weight:700;color:#ffffff;">' + title + '</div>' +
    '<div style="font-size:11px;color:var(--muted);margin-top:2px;">' + sub + '</div>' +
    '</div>' +
    '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="color:' + (accent ? 'var(--accent)' : 'var(--muted)') + ';flex-shrink:0;"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
    '</button>';
}

function shuffleThemesNow() {
  var enabled = getEnabledDayThemes();
  var pool = enabled.slice();
  for (var i = pool.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }
  var nDays = Math.max(5, (state.days || []).length);
  var next = [];
  for (var k = 0; k < nDays; k++) next.push(pool[k % pool.length]);
  state.dayThemes = next;
  saveState();
  applyActiveBackground(true);
  renderWorkout();
  toast('Temas dos dias embaralhados!');
}

function setAllThemesEnabled(enableAll) {
  state.disabledThemes = enableAll ? [] : DAY_THEME_IDS.slice(5);
  saveState();
  applyActiveBackground(false);
  openSettingsSheet('visual');
  toast(enableAll ? 'Todos os ' + DAY_THEME_IDS.length + ' temas ativados!' : 'Mantidos os 5 temas principais');
}

function openSettingsSheet(tab) {
  if (tab) activeSettingsTab = tab;
  var t = activeSettingsTab || 'treino';

  var tabsBar =
    '<div class="run-mode-row" style="padding:0 0 14px;border-top:none;">' +
    '<button class="mini-chip' + (t === 'treino' ? ' active' : '') + '" onclick="openSettingsSheet(\'treino\')">Treino</button>' +
    '<button class="mini-chip' + (t === 'visual' ? ' active' : '') + '" onclick="openSettingsSheet(\'visual\')">Visual</button>' +
    '<button class="mini-chip' + (t === 'nuvem' ? ' active' : '') + '" onclick="openSettingsSheet(\'nuvem\')">Nuvem</button>' +
    '</div>';

  var bodyHtml = '';
  if (t === 'treino') {
    bodyHtml =
      settingRowHtml('Montar / Editar Divisão', 'Trocar exercícios, equipamentos e número de séries', 'openWorkoutSplitSheet()', true) +
      settingRowHtml('ManaSensei (IA)', 'Montar treinos sob medida e dicas de progressão', 'openAiCoachSheet()', false) +
      settingRowHtml('Pulseira &amp; Frequência Cardíaca', 'Huawei Band 10 (BLE) e zonas do Mob Psycho 100', 'openHrConfigSheet()', false) +
      settingRowHtml('Backup Manual (JSON)', 'Exportar, copiar ou restaurar arquivo local', 'openBackupSheet()', false);
  } else if (t === 'visual') {
    var disabled = Array.isArray(state.disabledThemes) ? state.disabledThemes : [];
    var activeCount = DAY_THEME_IDS.length - disabled.length;
    var themesGrid = DAY_THEME_IDS.map(function (id) {
      var th = THEMES[id];
      if (!th) return '';
      var isOn = disabled.indexOf(id) === -1;
      return '<button onclick="toggleThemeEnabled(\'' + id + '\')" style="padding:6px 10px;border-radius:999px;font-size:11px;font-weight:600;border:1px solid ' +
        (isOn ? th.accent : 'var(--hairline)') + ';background:' +
        (isOn ? ('rgba(' + th.rgb + ',0.20)') : 'rgba(255,255,255,0.03)') + ';color:' +
        (isOn ? '#ffffff' : 'var(--muted)') + ';">' + escHtml(th.label) + '</button>';
    }).join('');
    var curHistTheme = state.historyTheme || 'botafogo';
    var histThemesHtml = ['botafogo', 'corinthians', 'fortaleza'].map(function (id) {
      var th = THEMES[id];
      if (!th) return '';
      var isSel = (curHistTheme === id);
      return '<button onclick="setHistoryTheme(\'' + id + '\')" style="padding:6px 12px;border-radius:999px;font-size:11px;font-weight:700;border:1px solid ' +
        (isSel ? th.accent : 'var(--hairline)') + ';background:' +
        (isSel ? ('rgba(' + th.rgb + ',0.24)') : 'rgba(255,255,255,0.04)') + ';color:' +
        (isSel ? '#ffffff' : 'var(--muted)') + ';">' + escHtml(th.label) + '</button>';
    }).join('');
    bodyHtml =
      settingRowHtml('Galeria de Artes', 'Escolher, trocar ou importar fotos do tema atual', 'openGallerySheet()', false) +
      '<div id="histThemeRow" style="margin:6px 0 12px;">' +
      '<div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted);margin-bottom:6px;">Tema do Histórico</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + histThemesHtml + '</div>' +
      '</div>' +
      '<div class="fluid-field" style="margin-top:4px;">' +
      '<label>Escurecimento do fundo (<span id="scrimPctLbl">' + state.scrimPct + '%</span>)</label>' +
      '<input class="fluid-range" type="range" min="10" max="75" value="' + state.scrimPct + '" oninput="updateScrimPct(this.value)" />' +
      '</div>' +
      '<div class="toggle-row" style="padding:4px 0 10px;">' +
      '<div><div style="font-size:13px;font-weight:600;">Troca automática de arte (25s)</div><div style="font-size:11px;color:var(--muted);">Alterna entre as fotos do tema</div></div>' +
      '<button class="toggle-btn' + (state.autoRotate ? ' on' : '') + '" id="autoRotBtn" onclick="toggleAutoRotate()"><span class="toggle-knob"></span></button>' +
      '</div>' +
      '<div class="toggle-row" style="padding:4px 0 10px;">' +
      '<div><div style="font-size:13px;font-weight:600;">Efeitos de fundo</div><div style="font-size:11px;color:var(--muted);">Desative para fluidez máxima e bateria</div></div>' +
      '<button class="toggle-btn' + (state.fxEnabled !== false ? ' on' : '') + '" id="fxEnabledBtn" onclick="toggleFxEnabled()"><span class="toggle-knob"></span></button>' +
      '</div>' +
      '<div class="toggle-row" style="padding:4px 0 12px;">' +
      '<div><div style="font-size:13px;font-weight:600;">Efeitos sonoros</div><div style="font-size:11px;color:var(--muted);">Cliques, descanso, cortes e vitória <button class="text-action-btn" style="font-size:11px;padding:0 4px;color:var(--accent);font-weight:700;" onclick="testManaSound()">Testar 🔊</button></div></div>' +
      '<button class="toggle-btn' + (state.soundEnabled !== false ? ' on' : '') + '" id="soundEnabledBtn" onclick="toggleSoundEnabled()"><span class="toggle-knob"></span></button>' +
      '</div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
      '<span style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted);">Temas ativos (' + activeCount + '/' + DAY_THEME_IDS.length + ')</span>' +
      '<div style="display:flex;gap:8px;">' +
      '<button class="text-action-btn" style="font-size:11px;padding:2px 4px;color:var(--accent);font-weight:700;" onclick="shuffleThemesNow()">Embaralhar</button>' +
      '<button class="text-action-btn" style="font-size:11px;padding:2px 4px;" onclick="setAllThemesEnabled(true)">Todos</button>' +
      '<button class="text-action-btn" style="font-size:11px;padding:2px 4px;" onclick="setAllThemesEnabled(false)">Só 5</button>' +
      '</div></div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px;">' + themesGrid + '</div>';
  } else {
    var cfg = getCloudCfg();
    var onlineTxt = navigator.onLine ? 'Online' : 'Offline';
    var accTitle = cfg.userEmail ? (escHtml(cfg.displayName || cfg.userEmail.split('@')[0]) + '#' + escHtml(cfg.userTag || '0001')) : 'Entrar / Criar Conta';
    var accSub = cfg.userEmail ? (escHtml(cfg.userEmail) + (cfg.lastSyncAt ? (' · Sync: ' + cfg.lastSyncAt) : '')) : 'Sincronize treinos e participe da Rankeada';
    bodyHtml =
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;font-size:11px;color:var(--muted);">' +
      '<span>Status: <b style="color:#ffffff;">' + onlineTxt + '</b></span>' +
      '<span>ManaZone v' + APP_VERSION + '</span>' +
      '</div>' +
      settingRowHtml(accTitle, accSub, 'openAuthSheet()', true) +
      settingRowHtml('Grandes Jogos Mágicos', 'Placar global, amigos e título exclusivo de #1', 'openRankingSheet()', false) +
      settingRowHtml('Chave Gemini (ManaSensei IA)', 'Opcional — ativar IA avançada online', 'openCloudSyncSheet()', false) +
      settingRowHtml('Logs &amp; Diagnóstico', (getAppLogs().length ? (getAppLogs().length + ' evento(s) registrado(s)') : 'Nenhum erro registrado'), 'openLogsSheet()', false) +
      '<div class="sheet-actions-row" style="margin-top:4px;">' +
      '<button class="secondary-btn" onclick="syncCloudArts(false)">Sincronizar Artes</button>' +
      '<button class="secondary-btn" onclick="checkOtaUpdate(false)">Checar Atualização</button>' +
      '</div>';
  }

  openSheet(
    '<div class="sheet-title">Configurações</div>' +
    tabsBar +
    bodyHtml
  );
}

function toggleFxEnabled() {
  state.fxEnabled = (state.fxEnabled === false);
  saveState();
  document.body.classList.toggle('no-fx', state.fxEnabled === false);
  var btn = document.getElementById('fxEnabledBtn');
  if (btn) btn.classList.toggle('on', state.fxEnabled !== false);
  toast(state.fxEnabled ? 'Efeitos ativados' : 'Modo fluidez máxima ativado');
}

function toggleSoundEnabled() {
  state.soundEnabled = (state.soundEnabled === false);
  saveState();
  var btn = document.getElementById('soundEnabledBtn');
  if (btn) btn.classList.toggle('on', state.soundEnabled !== false);
  if (state.soundEnabled) ManaSFX.setCheck();
  toast(state.soundEnabled ? 'Sons ativados' : 'Modo silencioso ativado');
}

var CARDIO_PROFILES = {
  'corrida-rua': { label: 'Corrida na Rua', themeId: 'kaze-ga', hiitLabel: 'Fartlek / HIIT', ready: 'Pronto para correr na rua', tip: 'Corrida ao ar livre — controle seu pace médio e mantenha cadência constante.' },
  esteira: { label: 'Esteira', themeId: 'kaze-ga', hiitLabel: 'HIIT', ready: 'Pronto para correr', tip: 'Corrida ou caminhada inclinada — ajuste velocidade e inclinação.' },
  escada: { label: 'Escada', themeId: 'tower-of-god', hiitLabel: 'Subida HIIT', ready: 'Pronto para subir a Torre', tip: 'Simulador de escada (StairMaster) — mantenha postura ereta sem apoiar todo o peso no corrimão.' },
  bike: { label: 'Bicicleta', themeId: 'yowamushi-pedal', hiitLabel: 'Sprint', ready: 'Pronto para pedalar', tip: 'Spinning / Ergométrica — controle resistência e mantenha RPM constante.' },
  eliptico: { label: 'Elíptico', themeId: 'cardio-kuroko', hiitLabel: 'Ritmo HIIT', ready: 'Pronto para o elíptico', tip: 'Cardio contínuo de baixo impacto — ótimo para dias de perna mantendo cadência alta.' },
  corda: { label: 'Pular Corda', themeId: 'cardio-ippo', hiitLabel: 'Rounds', ready: 'Pronto para os rounds', tip: 'Rounds estilo boxe — saltos curtos na ponta dos pés, punhos firmes e respiração ritmada.' }
};

var cardioViewMode = 'menu';

function getCardioType() {
  var ct = (state && state.runConfig && state.runConfig.cardioType) ? state.runConfig.cardioType : 'esteira';
  return CARDIO_PROFILES[ct] ? ct : 'esteira';
}

function renderCardioMenuCards() {
  var box = document.getElementById('cardioMenuCards');
  if (!box) return;
  var items = [
    { title: 'Corrida', sub: 'Rua ou Esteira · Kaze ga Tsuyoku Fuiteiru', color: '#38bdf8', rgb: '56, 189, 248', action: 'showCardioRunSub()' },
    { title: 'Escada', sub: 'StairMaster · Tower of God', color: '#38bdf8', rgb: '56, 189, 248', action: "selectCardioSession('escada')" },
    { title: 'Bicicleta', sub: 'Spinning / Ergométrica · Yowamushi Pedal', color: '#facc15', rgb: '250, 204, 21', action: "selectCardioSession('bike')" },
    { title: 'Elíptico', sub: 'Ritmo & Resistência · Kuroko no Basket', color: '#f43f5e', rgb: '244, 63, 94', action: "selectCardioSession('eliptico')" },
    { title: 'Pular Corda', sub: 'Rounds estilo Boxe · Hajime no Ippo', color: '#ef4444', rgb: '239, 68, 68', action: "selectCardioSession('corda')" }
  ];
  box.innerHTML = items.map(function (it) {
    return '<button onclick="' + it.action + '" style="width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 18px;margin-bottom:10px;border-radius:16px;text-align:left;background:rgba(' + it.rgb + ',0.13);border:1px solid rgba(' + it.rgb + ',0.45);">' +
      '<div style="font-size:16px;font-weight:700;color:#ffffff;">' + it.title + '</div>' +
      '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" style="color:' + it.color + ';flex-shrink:0;"><polyline points="9 18 15 12 9 6"></polyline></svg>' +
      '</button>';
  }).join('');
}

function syncCardioViews() {
  var m = document.getElementById('cardioMenuView');
  var r = document.getElementById('cardioRunSubView');
  var a = document.getElementById('cardioActiveView');
  if (!m || !r || !a) return;
  m.style.display = (cardioViewMode === 'menu') ? 'block' : 'none';
  r.style.display = (cardioViewMode === 'run-sub') ? 'block' : 'none';
  a.style.display = (cardioViewMode === 'active') ? 'block' : 'none';
  if (cardioViewMode === 'menu') renderCardioMenuCards();
}

function showCardioMenu() {
  cardioViewMode = 'menu';
  syncCardioViews();
}

function showCardioRunSub() {
  cardioViewMode = 'run-sub';
  if (!state.runConfig) state.runConfig = { mode: 'livre', targetMin: 15, hiitRunSec: 60, hiitWalkSec: 60 };
  state.runConfig.cardioType = 'esteira';
  applyActiveBackground(true);
  syncCardioViews();
}

function selectCardioSession(type) {
  if (!CARDIO_PROFILES[type]) return;
  if (!state.runConfig) state.runConfig = { mode: 'livre', targetMin: 15, hiitRunSec: 60, hiitWalkSec: 60 };
  state.runConfig.cardioType = type;
  if (type === 'corda' && state.runConfig.mode === 'livre') {
    state.runConfig.mode = 'hiit';
    state.runConfig.hiitRunSec = 120;
    state.runConfig.hiitWalkSec = 30;
  }
  cardioViewMode = 'active';
  saveState();
  applyActiveBackground(true);
  syncCardioViews();
  renderTreadmill();
}

function setCardioType(type) { selectCardioSession(type); }

function getActiveThemeId() {
  if (activeTab === 'esteira') return CARDIO_PROFILES[getCardioType()].themeId;
  if (activeTab === 'historico') return state.historyTheme || 'botafogo';
  return getDayThemeId(state.activeDay);
}

function setHistoryTheme(tId) {
  if (!THEMES[tId]) return;
  state.historyTheme = tId;
  saveState();
  applyActiveBackground(true);
  toast('Tema do Histórico: ' + THEMES[tId].label);
  if (document.getElementById('histThemeRow')) openSettingsSheet('visual');
}
window.setHistoryTheme = setHistoryTheme;

function getActiveTheme() { return THEMES[getActiveThemeId()] || THEMES['black-clover']; }

function getActiveArtItem() {
  var tId = getActiveThemeId();
  var list = themeGalleries[tId] || [];
  if (!list.length && tId === 'cardio-kuroko') list = themeGalleries['kuroko'] || [];
  if (!list.length) return null;
  var idx = state.activeArtByTheme[tId] || 0;
  if (idx >= list.length) idx = 0;
  return list[idx];
}

function getMobDynamicAccent() {
  var pct = getMobPercent();
  if (pct >= 80) return { accent: '#ef4444', rgb: '239, 68, 68', text: '#ffffff' };
  if (pct >= 50) return { accent: '#d946ef', rgb: '217, 70, 239', text: '#ffffff' };
  return { accent: '#a855f7', rgb: '168, 85, 247', text: '#ffffff' };
}

function applyScrim(artLuma) {
  var extra = (typeof artLuma === 'number' && artLuma > 135) ? Math.min(0.22, ((artLuma - 135) / 120) * 0.22) : 0;
  var op = Math.max(0.20, Math.min(0.88, ((state.scrimPct || 48) / 100) + extra));
  var scrimEl = document.getElementById('bgScrim');
  if (scrimEl) {
    scrimEl.style.background =
      'linear-gradient(180deg, rgba(4,4,8,' + (op * 0.55).toFixed(2) + ') 0%, rgba(4,4,8,' + (op * 0.68).toFixed(2) + ') 30%, rgba(4,4,8,' + Math.min(0.90, op + 0.26).toFixed(2) + ') 62%, rgba(4,4,8,' + Math.min(0.95, op + 0.38).toFixed(2) + ') 100%)';
  }
}

function formatThemeQuoteHtml(theme) {
  if (!theme || !Array.isArray(theme.quotes) || !theme.quotes.length) return '';
  var idx = (state.quoteWeek || 0) % theme.quotes.length;
  var q = theme.quotes[idx];
  return '“' + escHtml(q.text) + '” <span class="quote-author">— ' + escHtml(q.author) + '</span>';
}

function applyActiveBackground(withCrossfade) {
  var tId = getActiveThemeId();
  var theme = getActiveTheme();
  var art = getActiveArtItem();
  if (art && art.bundled && !art._colorExtracted) hydrateBundledArtColor(tId, art);
  var col = art ? art : (tId === 'mob-psycho' ? getMobDynamicAccent() : theme);

  document.documentElement.style.setProperty('--accent', col.accent);
  document.documentElement.style.setProperty('--accent-rgb', col.rgb);
  document.documentElement.style.setProperty('--accent-text', col.text);

  var wkQuote = document.getElementById('workoutQuote');
  if (wkQuote && activeTab === 'treino') wkQuote.innerHTML = formatThemeQuoteHtml(theme);
  var runQ = document.getElementById('runQuote');
  if (runQ && activeTab === 'esteira') runQ.innerHTML = formatThemeQuoteHtml(theme);
  var histQ = document.getElementById('histQuote');
  if (histQ && activeTab === 'historico') histQ.innerHTML = formatThemeQuoteHtml(theme);

  var hasArts = (themeGalleries[tId] || []).length > 0;
  var pTr = document.getElementById('importPillTreino');
  var pTrTxt = document.getElementById('importPillTreinoTxt');
  if (pTr) pTr.classList.toggle('hidden', hasArts);
  if (pTrTxt) pTrTxt.textContent = 'Adicionar artes';

  var pEs = document.getElementById('importPillEsteira');
  var pEsTxt = document.getElementById('importPillEsteiraTxt');
  if (pEs) pEs.classList.toggle('hidden', hasArts);
  if (pEsTxt) pEsTxt.textContent = 'Adicionar artes';

  var pHi = document.getElementById('importPillHist');
  if (pHi) pHi.classList.toggle('hidden', hasArts);

  var artLuma = (art && typeof art.luma === 'number') ? art.luma : 90;
  applyScrim(artLuma);

  var nextSlot = withCrossfade ? (activeSlideSlot === 'A' ? 'B' : 'A') : activeSlideSlot;
  var prevSlot = nextSlot === 'A' ? 'B' : 'A';
  var nextSlide = document.getElementById('bgSlide' + nextSlot);
  var prevSlide = document.getElementById('bgSlide' + prevSlot);
  var nextFall = document.getElementById('bgFall' + nextSlot);
  var nextImg = document.getElementById('bgImg' + nextSlot);

  if (nextFall) nextFall.style.background = theme.fallback;
  if (nextImg) {
    if (art && art.dataUrl) {
      nextImg.classList.remove('hidden-img');
      nextImg.src = art.dataUrl;
      // Adequação automática de brilho para artes muito claras (estático, zero custo de GPU)
      if (artLuma > 145) {
        nextImg.style.filter = 'brightness(0.66) contrast(1.12) saturate(1.06)';
      } else if (artLuma > 105) {
        nextImg.style.filter = 'brightness(0.82) contrast(1.06)';
      } else {
        nextImg.style.filter = 'none';
      }
    } else {
      nextImg.classList.add('hidden-img');
      nextImg.removeAttribute('src');
      nextImg.style.filter = 'none';
    }
  }
  if (nextSlide && prevSlide) {
    nextSlide.classList.add('active');
    if (withCrossfade) prevSlide.classList.remove('active');
    activeSlideSlot = nextSlot;
  }
}

function nextThemeArt() {
  var tId = getActiveThemeId();
  var list = themeGalleries[tId] || [];
  if (list.length <= 1) { openGallerySheet(); return; }
  state.activeArtByTheme[tId] = ((state.activeArtByTheme[tId] || 0) + 1) % list.length;
  saveState();
  applyActiveBackground(true);
  safeVibrate(14);
  ManaSFX.tap();
  toast(list[state.activeArtByTheme[tId]].name);
}

function syncAutoRotate() {
  clearInterval(autoRotateTimer);
  if (state.autoRotate) {
    autoRotateTimer = setInterval(function () {
      if (document.hidden) return;
      var tId = getActiveThemeId();
      var list = themeGalleries[tId] || [];
      if (list.length > 1) {
        state.activeArtByTheme[tId] = ((state.activeArtByTheme[tId] || 0) + 1) % list.length;
        saveState();
        applyActiveBackground(true);
      }
    }, 25000);
  }
}

/* ======================================================================
   MOTOR LEVE DE PARTÍCULAS EM <CANVAS>
   ====================================================================== */
var canvas = document.getElementById('bgCanvas');
var ctx = canvas ? canvas.getContext('2d') : null;
var particles = [];
var cW = 180, cH = 320;

function resizeCanvas() {
  if (!canvas) return;
  cW = Math.max(160, Math.round((window.innerWidth || 360) * 0.5));
  cH = Math.max(240, Math.round((window.innerHeight || 640) * 0.5));
  canvas.width = cW;
  canvas.height = cH;
}

function initParticles() {
  particles = [];
  for (var i = 0; i < 16; i++) {
    particles.push({
      x: Math.random() * cW,
      y: Math.random() * cH,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -0.2 - Math.random() * 0.4,
      r: 0.9 + Math.random() * 1.4,
      a: 0.16 + Math.random() * 0.36
    });
  }
}

// ~20 quadros/s, como antes, mas entre um quadro e outro o navegador fica realmente ocioso
var PARTICLE_FRAME_MS = 40;
var PARTICLE_IDLE_MS = 400;
var particleTimer = null;

function particlesPaused() {
  if (document.hidden || swipeAnimating || state.fxEnabled === false || !introFinished) return true;
  var sb = document.getElementById('sheetBackdrop');
  return !!(sb && sb.classList.contains('open'));
}

function scheduleParticles(delayMs) {
  clearTimeout(particleTimer);
  particleTimer = setTimeout(function () { requestAnimationFrame(animateParticles); }, delayMs);
}

function animateParticles(ts) {
  if (!ctx) return;
  if (particlesPaused()) { scheduleParticles(PARTICLE_IDLE_MS); return; }
  scheduleParticles(PARTICLE_FRAME_MS);
  ctx.clearRect(0, 0, cW, cH);
  var theme = getActiveTheme();
  var art = getActiveArtItem();
  var rgb = art ? art.rgb : theme.rgb;
  var speed = (activeTab === 'esteira' && state.timers.runRunning) ? 2.2 : 1.0;

  for (var i = 0; i < particles.length; i++) {
    var p = particles[i];
    if (theme.particle === 'wind') {
      p.x += (1.1 + p.r * 0.55) * speed;
      p.y += Math.sin(p.x * 0.015) * 0.2;
      if (p.x > cW + 18) { p.x = -18; p.y = Math.random() * cH; }
      ctx.strokeStyle = 'rgba(' + rgb + ',' + p.a + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 16 * speed, p.y);
      ctx.stroke();
    } else if (theme.particle === 'slashes') {
      p.x += p.vx * 1.3 * speed;
      p.y += p.vy * 1.15 * speed;
      if (p.y < -14) { p.y = cH + 14; p.x = Math.random() * cW; }
      if (p.x < -14) p.x = cW + 14;
      if (p.x > cW + 14) p.x = -14;
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (p.a * 1.1) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.r * 3.5, p.y - p.r * 5);
      ctx.stroke();
    } else if (theme.particle === 'bolts') {
      p.x += p.vx * 1.4 * speed;
      p.y += p.vy * 1.25 * speed;
      if (p.y < -14) { p.y = cH + 14; p.x = Math.random() * cW; }
      ctx.strokeStyle = 'rgba(' + rgb + ',' + (p.a * 1.15) + ')';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + 3, p.y - 4);
      ctx.lineTo(p.x - 2, p.y - 8);
      ctx.stroke();
    } else if (theme.particle === 'stars') {
      p.y += p.vy * 0.45;
      if (p.y < -10) { p.y = cH + 10; p.x = Math.random() * cW; }
      var twinkle = 0.4 + 0.6 * Math.abs(Math.sin((ts || 0) * 0.002 + i));
      ctx.fillStyle = 'rgba(' + rgb + ',' + (p.a * twinkle) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      p.x += p.vx * speed;
      p.y += p.vy * speed;
      if (p.y < -10) { p.y = cH + 10; p.x = Math.random() * cW; }
      if (p.x < -10) p.x = cW + 10;
      if (p.x > cW + 10) p.x = -10;
      ctx.fillStyle = 'rgba(' + rgb + ',' + p.a + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
