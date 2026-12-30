/* Histórico, gráfico de PR e backup */
'use strict';

/* ======================================================================
   ABA HISTÓRICO & BACKUP JSON
   ====================================================================== */
var selectedPrExId = 'd1e1';

function getManaRank(xp) {
  var ranks = [
    { name: 'Aprendiz de Mana', min: 0 },
    { name: 'Cavaleiro Mágico', min: 500 },
    { name: 'Cavaleiro Sênior', min: 1500 },
    { name: 'Vice-Capitão', min: 3000 },
    { name: 'Capitão de Esquadrão', min: 5500 },
    { name: 'Rei Mago', min: 9000 }
  ];
  var cur = ranks[0], next = ranks[1];
  for (var i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].min) { cur = ranks[i]; next = ranks[i + 1] || null; }
  }
  var pct = next ? Math.min(100, Math.round(((xp - cur.min) / (next.min - cur.min)) * 100)) : 100;
  return { name: cur.name, pct: pct, nextName: next ? next.name : 'Máximo' };
}

function renderPrChart() {
  var wrap = document.getElementById('prChartWrap');
  if (!wrap) return;
  var allEx = [];
  state.days.forEach(function (d) { d.exercises.forEach(function (e) { allEx.push(e); }); });
  if (!allEx.some(function (e) { return e.id === selectedPrExId; })) selectedPrExId = allEx[0].id;

  var pts = [];
  for (var i = state.history.length - 1; i >= 0; i--) {
    var h = state.history[i];
    if (h.exWeights && typeof h.exWeights[selectedPrExId] === 'number') {
      pts.push({ w: h.exWeights[selectedPrExId], d: h.date });
    }
  }
  var curEx = allEx.find(function (e) { return e.id === selectedPrExId; });
  var prVal = curEx && curEx.prWeight ? curEx.prWeight : (pts.length ? Math.max.apply(null, pts.map(function (p) { return p.w; })) : (curEx ? curEx.weight : 0));

  var optsHtml = allEx.map(function (e) {
    return '<option value="' + escHtml(e.id) + '"' + (e.id === selectedPrExId ? ' selected' : '') + '>' + escHtml(e.name) + '</option>';
  }).join('');

  var svgHtml = '';
  if (pts.length >= 2) {
    var ws = pts.map(function (p) { return p.w; });
    var minV = Math.min.apply(null, ws);
    var maxV = Math.max.apply(null, ws);
    var span = Math.max(1, maxV - minV);
    var coords = pts.map(function (p, idx) {
      var x = 14 + (idx / (pts.length - 1)) * 272;
      var y = 66 - ((p.w - minV) / span) * 48;
      return { x: x.toFixed(1), y: y.toFixed(1), w: p.w };
    });
    var poly = coords.map(function (c) { return c.x + ',' + c.y; }).join(' ');
    var dots = coords.map(function (c) { return '<circle cx="' + c.x + '" cy="' + c.y + '" r="3.2" fill="var(--accent)"/>'; }).join('');
    svgHtml = '<svg viewBox="0 0 300 78" style="width:100%;height:78px;overflow:visible;">' +
      '<polyline fill="none" stroke="var(--accent)" stroke-width="2" points="' + poly + '" style="filter:drop-shadow(0 0 6px rgba(var(--accent-rgb),0.75));"/>' +
      dots + '</svg>';
  } else {
    svgHtml = '<div style="font-size:11.5px;color:var(--faint);padding:8px 0;">Finalize 2+ sessões deste exercício para ver o gráfico de evolução.</div>';
  }

  wrap.innerHTML =
    '<div class="pr-chart-head">' +
    '<select class="pr-select" onchange="selectPrExercise(this.value)">' + optsHtml + '</select>' +
    '<span class="pr-badge num">PR · ' + prVal + ' kg</span>' +
    '</div>' + svgHtml;
}

function selectPrExercise(id) {
  selectedPrExId = id;
  renderPrChart();
}

function renderHistory() {
  var workoutsCount = 0, runsCount = 0, totalKm = 0, weekCount = 0;
  var sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  state.history.forEach(function (h) {
    if (h.type === 'esteira') { runsCount++; totalKm += (h.km || 0); }
    else workoutsCount++;
    var ts = h.ts || parseInt(h.id, 10) || 0;
    if (ts >= sevenDaysAgo) weekCount++;
  });
  document.getElementById('statWorkouts').textContent = String(workoutsCount);
  document.getElementById('statRuns').textContent = String(runsCount);
  document.getElementById('statKm').textContent = totalKm.toFixed(1);
  var subEl = document.getElementById('histSubLabel');
  if (subEl) {
    subEl.textContent = weekCount > 0
      ? ('Últimos 7 dias: ' + weekCount + (weekCount === 1 ? ' sessão' : ' sessões') + ' · Salvo offline')
      : 'Sessões salvas offline no seu aparelho';
  }

  var rankEl = document.getElementById('rankStrip');
  if (rankEl) {
    var xp = computeUserRankingStats().xp; // mesmo cálculo da Rankeada
    var rk = getManaRank(xp);
    var streakWeeks = state.quoteWeek || 0;
    rankEl.innerHTML =
      '<div class="rank-top">' +
      '<span class="rank-name">' + escHtml(rk.name) + '</span>' +
      '<span class="rank-meta num">' + xp + ' MANA · ' + streakWeeks + ' sem.</span>' +
      '</div>' +
      '<div class="rank-bar-track"><div class="rank-bar-fill" style="width:' + rk.pct + '%"></div></div>';
  }
  renderPrChart();

  var el = document.getElementById('histList');
  if (!state.history.length) {
    el.innerHTML = '<div class="empty-state">Nenhuma sessão registrada ainda.<br/>Finalize um treino ou corrida para começar seu histórico alvinegro.</div>';
    return;
  }
  el.innerHTML = state.history.map(function (h) {
    var volText = (h.type !== 'esteira' && h.volumeKg > 0) ? (' · ' + h.volumeKg + ' kg vol.') : '';
    return '<div class="hist-item">' +
      '<div class="hist-head-row">' +
      '<div>' +
      '<div class="hist-meta">' + (h.type === 'esteira' ? escHtml((CARDIO_PROFILES[h.cardioType] || CARDIO_PROFILES.esteira).label) : 'Musculação') + ' · ' + escHtml(h.date) + ' · ' + escHtml(h.duration) + volText + '</div>' +
      '<div class="hist-title">' + escHtml(h.title) + '</div>' +
      '</div>' +
      '<button class="hist-del-btn" onclick="askDeleteHistory(\'' + escHtml(h.id) + '\')" aria-label="Remover registro">×</button>' +
      '</div>' +
      '<div class="hist-summary">' + escHtml(h.summary) + '</div>' +
      '</div>';
  }).join('');
}

function askDeleteHistory(id) {
  var item = state.history.find(function (h) { return String(h.id) === String(id); });
  if (!item) return;
  openSheet(
    '<div class="sheet-title">Remover registro?</div>' +
    '<div class="sheet-sub">' + escHtml(item.title) + ' (' + escHtml(item.date) + ') será removido do histórico local.</div>' +
    '<div class="sheet-actions-row">' +
    '<button class="secondary-btn" onclick="closeSheet()">Cancelar</button>' +
    '<button class="primary-btn" style="margin-top:0;height:44px;background:var(--danger);color:#ffffff;" onclick="confirmDeleteHistory(\'' + escHtml(item.id) + '\')">Remover</button>' +
    '</div>'
  );
}

function confirmDeleteHistory(id) {
  state.history = state.history.filter(function (h) { return String(h.id) !== String(id); });
  saveState(); renderHistory(); closeSheet(); toast('Registro removido');
}

function exportBackupJSON() {
  try {
    var payload = JSON.stringify(state, null, 2);
    if (navigator.share && typeof File !== 'undefined') {
      var shareFile = new File([payload], 'manazone-backup.json', { type: 'application/json' });
      if (!navigator.canShare || navigator.canShare({ files: [shareFile] })) {
        navigator.share({ title: 'Backup ManaZone', files: [shareFile] }).catch(function () {});
        toast('Compartilhando backup JSON...');
        return;
      }
    }
    var blob = new Blob([payload], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'manazone-backup.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast('Backup JSON exportado');
  } catch (e) { toast('Use a opção Copiar JSON'); }
}

function copyBackupJSON() {
  var payload = JSON.stringify(state);
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(payload).then(function () {
        toast('JSON copiado para a área de transferência!');
      }).catch(function () { fallbackCopyText(payload); });
      return;
    }
  } catch (e) {}
  fallbackCopyText(payload);
}

function fallbackCopyText(text) {
  try {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast('JSON copiado!');
  } catch (e) { toast('Não foi possível copiar'); }
}

function openBackupSheet() {
  openSheet(
    '<div class="sheet-title">Backup Offline (JSON)</div>' +
    '<div class="sheet-sub">Salve seu histórico e cargas fora do aparelho. No Android, você pode baixar/compartilhar o arquivo ou copiar o texto JSON.</div>' +
    '<div class="sheet-actions-row" style="margin-top:0;">' +
    '<button class="secondary-btn" onclick="copyBackupJSON()">Copiar JSON</button>' +
    '<button class="primary-btn" style="margin-top:0;height:44px;" onclick="exportBackupJSON()">Baixar / Enviar</button>' +
    '</div>'
  );
}

function openRestoreSheet() {
  openSheet(
    '<div class="sheet-title">Restaurar Backup</div>' +
    '<div class="sheet-sub">Selecione um arquivo .json ou cole o texto copiado abaixo.</div>' +
    '<button class="secondary-btn" style="margin-bottom:14px;" onclick="triggerImportJSON()">Escolher arquivo .json</button>' +
    '<div class="fluid-field"><label>Ou cole o JSON aqui</label><textarea class="fluid-textarea" id="pasteJsonInput" placeholder="{&quot;days&quot;:[...]}"></textarea></div>' +
    '<button class="primary-btn" style="margin-top:0;" onclick="restorePastedJSON()">Restaurar texto colado</button>'
  );
}

function restorePastedJSON() {
  var el = document.getElementById('pasteJsonInput');
  var raw = el ? el.value.trim() : '';
  if (!raw) { toast('Cole o JSON primeiro'); return; }
  try {
    var p = JSON.parse(raw);
    if (p && Array.isArray(p.days) && p.days.length === 5) {
      if (!p.timers || typeof p.timers !== 'object') p.timers = defaultTimers();
      ensureSetWeights(p.days);
      state = p; saveState(); applyActiveBackground(true); renderWorkout(); renderTreadmill(); renderHistory();
      closeSheet(); toast('Backup restaurado!');
    } else { toast('JSON inválido'); }
  } catch (e) { toast('Erro ao ler JSON'); }
}

function triggerImportJSON() {
  var inp = document.getElementById('jsonFileInput');
  if (inp) { inp.value = ''; inp.click(); }
}

document.getElementById('jsonFileInput').addEventListener('change', function (e) {
  var f = e.target.files && e.target.files[0];
  if (!f) return;
  var reader = new FileReader();
  reader.onload = function (ev) {
    try {
      var p = JSON.parse(ev.target.result);
      if (p && Array.isArray(p.days) && p.days.length >= 1) {
        if (!p.timers || typeof p.timers !== 'object') p.timers = defaultTimers();
        ensureSetWeights(p.days);
        state = p; saveState(); applyActiveBackground(true); renderWorkout(); renderTreadmill(); renderHistory();
        toast('Backup restaurado!');
      } else { toast('JSON inválido'); }
    } catch (err) { toast('Erro ao ler JSON'); }
  };
  reader.readAsText(f);
});
