/* ManaSensei (local + Gemini) */
'use strict';

function buildLocalCoachSummary() {
  var readyUp = [];
  state.days.forEach(function (d) {
    d.exercises.forEach(function (ex) {
      if (ex.sets.every(function (s) { return s.reps >= ex.maxReps; })) {
        readyUp.push(ex.name + ' (' + ex.weight + 'kg → ' + Number((ex.weight + ex.step).toFixed(1)) + 'kg)');
      }
    });
  });
  var workouts = state.history.filter(function (h) { return h.type === 'musculacao'; });
  var runs = state.history.filter(function (h) { return h.type === 'esteira'; });
  var totalKm = runs.reduce(function (acc, r) { return acc + (Number(r.km) || 0); }, 0);
  var insights = [];
  if (readyUp.length) {
    insights.push('Progressão Dupla pronta em ' + readyUp.length + ' exercício(s): ' + readyUp.slice(0, 3).join(', ') + '.');
  } else {
    insights.push('Foque em bater o topo de repetições nas 3 séries para destravar o próximo aumento de carga.');
  }
  insights.push('Histórico acumulado: ' + workouts.length + ' treinos de força e ' + runs.length + ' corridas (' + totalKm.toFixed(1) + ' km).');
  var doneWeek = (state.weekDaysDone || []).length;
  insights.push('Semana atual: ' + doneWeek + '/5 dias concluídos. ' + (doneWeek >= 4 ? 'Falta pouco para o shuffle semanal de temas!' : 'Mantenha sessões abaixo de 35 min.'));
  return insights;
}

var pendingSenseiPlan = null;

function getSenseiChat() {
  if (!Array.isArray(state.senseiChat)) state.senseiChat = [];
  return state.senseiChat;
}

function clearSenseiChat() {
  state.senseiChat = [];
  pendingSenseiPlan = null;
  saveState();
  openAiCoachSheet();
  toast('Conversa limpa');
}

function makeSenseiExercise(libItem, equipOverride, idx) {
  var eq = equipOverride || (libItem.equips && libItem.equips[0]) || '';
  var setsArr = [];
  for (var i = 0; i < 3; i++) setsArr.push({ reps: libItem.minReps, done: false, weight: libItem.weight });
  return {
    id: 'ms_' + Date.now() + '_' + idx,
    name: libItem.name,
    equip: eq,
    anim: libItem.anim || 'press',
    minReps: libItem.minReps || 8,
    maxReps: libItem.maxReps || 12,
    restOptions: libItem.restOptions ? libItem.restOptions.slice() : [60, 90],
    restSec: libItem.restSec || 90,
    step: libItem.step || 2,
    weight: libItem.weight || 20,
    sets: setsArr
  };
}

function generateLocalWorkoutPlan(requestText) {
  var q = String(requestText || '').toLowerCase();
  var equipPref = '';
  if (q.indexOf('máquina') !== -1 || q.indexOf('maquina') !== -1) equipPref = 'Máquina';
  else if (q.indexOf('halter') !== -1) equipPref = 'Halter';
  else if (q.indexOf('barra') !== -1) equipPref = 'Barra';
  else if (q.indexOf('polia') !== -1 || q.indexOf('cabo') !== -1) equipPref = 'Polia';

  var groups = [];
  if (q.indexOf('peito') !== -1) groups.push('Peito');
  if (q.indexOf('costa') !== -1 || q.indexOf('dorsal') !== -1) groups.push('Costas');
  if (q.indexOf('ombro') !== -1 || q.indexOf('deltoide') !== -1) groups.push('Ombro');
  if (q.indexOf('braço') !== -1 || q.indexOf('braco') !== -1 || q.indexOf('bíceps') !== -1 || q.indexOf('biceps') !== -1 || q.indexOf('tríceps') !== -1 || q.indexOf('triceps') !== -1) groups.push('Braços');
  if (q.indexOf('perna') !== -1 || q.indexOf('quadríceps') !== -1 || q.indexOf('quadriceps') !== -1 || q.indexOf('posterior') !== -1 || q.indexOf('glúteo') !== -1 || q.indexOf('gluteo') !== -1) groups.push('Pernas');
  if (q.indexOf('core') !== -1 || q.indexOf('abdom') !== -1) groups.push('Core');
  if (!groups.length) {
    if (q.indexOf('superior') !== -1) groups = ['Peito', 'Costas', 'Ombro', 'Braços'];
    else if (q.indexOf('inferior') !== -1) groups = ['Pernas', 'Core'];
    else groups = ['Peito', 'Costas', 'Ombro', 'Braços'];
  }

  var picked = [];
  var usedNames = {};
  var pool = [];
  groups.forEach(function (g) {
    (EXERCISE_LIBRARY[g] || []).forEach(function (item) {
      if (!equipPref || (item.equips && item.equips.indexOf(equipPref) !== -1)) {
        pool.push({ group: g, item: item });
      }
    });
  });
  if (pool.length < 4) {
    groups.forEach(function (g) {
      (EXERCISE_LIBRARY[g] || []).forEach(function (item) { pool.push({ group: g, item: item }); });
    });
  }

  // Seleciona até 4 exercícios balanceados entre os grupos pedidos
  var gIdx = 0;
  var guard = 0;
  while (picked.length < 4 && guard < 40) {
    guard++;
    var targetGroup = groups[gIdx % groups.length];
    gIdx++;
    var cand = pool.find(function (p) { return p.group === targetGroup && !usedNames[p.item.name]; });
    if (cand) {
      usedNames[cand.item.name] = true;
      var chosenEq = (equipPref && cand.item.equips && cand.item.equips.indexOf(equipPref) !== -1) ? equipPref : ((cand.item.equips && cand.item.equips[0]) || '');
      picked.push(makeSenseiExercise(cand.item, chosenEq, picked.length));
    }
  }

  var title = groups.length === 1 ? ('Foco ' + groups[0]) : (groups.slice(0, 2).join(' & '));
  var subtitle = (equipPref ? (equipPref + ' · ') : '') + groups.join(', ');
  return {
    scope: 'day',
    title: title,
    subtitle: subtitle,
    exercises: picked
  };
}

function applyPendingSenseiPlan() {
  if (!pendingSenseiPlan || !Array.isArray(pendingSenseiPlan.exercises) || !pendingSenseiPlan.exercises.length) {
    toast('Nenhum treino pendente para aplicar');
    return;
  }
  var day = state.days[state.activeDay];
  day.title = pendingSenseiPlan.title || day.title;
  day.subtitle = pendingSenseiPlan.subtitle || day.subtitle;
  day.exercises = pendingSenseiPlan.exercises;
  expandedEx = 0;
  ensureSetWeights(state.days);
  saveState();
  renderWorkout();
  pendingSenseiPlan = null;
  closeSheet();
  toast('Treino aplicado no ' + day.short + '!');
}

function isWorkoutBuildRequest(q) {
  return /(monta|monte|cria|crie|gera|gere|foco|só máquina|so maquina|só halter|so halter|treino de|treino para|treino rápido|treino rapido)/i.test(q);
}

function buildLocalSenseiReply(question) {
  var q = String(question || '').toLowerCase();
  var day = state.days[state.activeDay];

  if (isWorkoutBuildRequest(q)) {
    var plan = generateLocalWorkoutPlan(q);
    pendingSenseiPlan = plan;
    var list = plan.exercises.map(function (e, i) {
      return (i + 1) + '. ' + e.name + (e.equip ? (' (' + e.equip + ')') : '') + ' — 3×' + e.minReps + '–' + e.maxReps + ' · ' + e.restSec + 's';
    }).join('\n');
    return 'Treino montado para ' + day.short + ' (' + plan.title + '):\n' + list + '\n\nToque no botão abaixo para aplicar direto no seu dia atual.';
  }

  if (q.indexOf('esteira') !== -1 || q.indexOf('corrida') !== -1 || q.indexOf('cardio') !== -1) {
    return 'Para ' + day.short + ' (' + day.title + '): ' + (day.treadmillTip || '15 min em ritmo moderado.');
  }

  if (q.indexOf('semana') !== -1 || q.indexOf('avaliar') !== -1 || q.indexOf('histórico') !== -1) {
    var w = state.history.filter(function (h) { return h.type === 'musculacao'; });
    var r = state.history.filter(function (h) { return h.type === 'esteira'; });
    var km = r.reduce(function (a, x) { return a + (Number(x.km) || 0); }, 0);
    var doneW = (state.weekDaysDone || []).length;
    return 'Semana atual: ' + doneW + '/5 dias concluídos. Acumulado: ' + w.length + ' treinos de força e ' + r.length + ' corridas (' + km.toFixed(1) + ' km).';
  }

  var lines = [];
  day.exercises.forEach(function (ex) {
    var ready = ex.sets.every(function (s) { return s.reps >= ex.maxReps; });
    if (ready) {
      lines.push('• ' + ex.name + ': subir para ' + Number((ex.weight + ex.step).toFixed(1)) + ' kg (meta batida).');
    } else {
      lines.push('• ' + ex.name + ': manter ' + ex.weight + ' kg e buscar ' + ex.maxReps + ' reps.');
    }
  });
  return 'Alvos para ' + day.short + ' (' + day.title + '):\n' + lines.join('\n');
}

function tryExtractGeminiPlan(rawText) {
  var m = String(rawText || '').match(/---TREINO_JSON---([\s\S]*?)---FIM_JSON---/);
  if (!m) return { cleanText: rawText, plan: null };
  var clean = rawText.replace(m[0], '').trim();
  try {
    var parsed = JSON.parse(m[1].trim());
    if (parsed && Array.isArray(parsed.exercises) && parsed.exercises.length) {
      var built = parsed.exercises.slice(0, 6).map(function (e, idx) {
        var minR = Math.max(4, parseInt(e.minReps, 10) || 8);
        var maxR = Math.max(minR, parseInt(e.maxReps, 10) || 12);
        var w = Math.max(0, Number(e.weight) || 20);
        var rest = Math.max(30, parseInt(e.restSec, 10) || 90);
        var setsN = Math.max(1, Math.min(6, parseInt(e.sets, 10) || 3));
        var setsArr = [];
        for (var i = 0; i < setsN; i++) setsArr.push({ reps: minR, done: false, weight: w });
        return {
          id: 'gm_' + Date.now() + '_' + idx,
          name: String(e.name || 'Exercício'),
          equip: String(e.equip || ''),
          anim: String(e.anim || 'press'),
          minReps: minR,
          maxReps: maxR,
          restOptions: [rest],
          restSec: rest,
          step: Number(e.step) || 2,
          weight: w,
          sets: setsArr
        };
      });
      return {
        cleanText: clean || 'Treino personalizado pronto! Toque abaixo para aplicar no dia atual.',
        plan: { scope: 'day', title: String(parsed.title || 'Treino Personalizado'), subtitle: String(parsed.subtitle || 'Montado pelo ManaSensei'), exercises: built }
      };
    }
  } catch (err) {}
  return { cleanText: clean || rawText, plan: null };
}

function openAiCoachSheet() {
  var cfg = getCloudCfg();
  var chat = getSenseiChat();
  var day = state.days[state.activeDay];

  var quickBar =
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px;">' +
    '<button class="mini-chip" style="height:30px;font-size:11px;" onclick="askManaSensei(\'Monta um treino foco em peito e costas\')">Foco Peito &amp; Costas</button>' +
    '<button class="mini-chip" style="height:30px;font-size:11px;" onclick="askManaSensei(\'Monta um treino foco em pernas e glúteos\')">Foco Pernas</button>' +
    '<button class="mini-chip" style="height:30px;font-size:11px;" onclick="askManaSensei(\'Monta um treino de superiores só com máquinas\')">Só Máquinas</button>' +
    '<button class="mini-chip" style="height:30px;font-size:11px;" onclick="askManaSensei(\'Como progredir no treino de hoje?\')">Progredir hoje</button>' +
    '</div>';

  var msgsHtml = chat.length
    ? chat.map(function (m) {
        var isUser = m.role === 'user';
        return '<div style="margin-bottom:8px;padding:10px 12px;border-radius:12px;font-size:12px;line-height:1.48;white-space:pre-line;' +
          (isUser
            ? 'background:rgba(var(--accent-rgb),0.18);border:1px solid rgba(var(--accent-rgb),0.4);color:#ffffff;margin-left:18px;'
            : 'background:rgba(255,255,255,0.06);border:1px solid var(--hairline);color:rgba(255,255,255,0.92);margin-right:10px;') +
          '">' + (isUser ? '' : '<div style="font-size:10px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:var(--accent);margin-bottom:4px;">ManaSensei</div>') +
          escHtml(m.text) + '</div>';
      }).join('')
    : '<div class="guide-note" style="margin-bottom:10px;">Peça qualquer treino (ex.: "monta um treino de braços só com halteres" ou "foco em posterior de coxa") que eu monto e aplico direto no seu ' + escHtml(day.short) + '.</div>';

  var applyBtnHtml = pendingSenseiPlan
    ? '<button class="primary-btn" style="margin-top:0;margin-bottom:10px;height:42px;font-size:13px;" onclick="applyPendingSenseiPlan()">Aplicar "' + escHtml(pendingSenseiPlan.title) + '" no ' + escHtml(day.short) + '</button>'
    : '';

  var modeTag = (cfg.geminiKey && navigator.onLine !== false)
    ? 'Gemini IA ativo · cria e aplica treinos sob medida'
    : 'Modo offline ativo · monta treinos locais (chave Gemini opcional em Nuvem)';

  openSheet(
    '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">' +
    '<div class="sheet-title" style="margin-bottom:0;">ManaSensei</div>' +
    (chat.length ? '<button class="text-action-btn" onclick="clearSenseiChat()">Limpar</button>' : '') +
    '</div>' +
    '<div class="sheet-sub" style="margin-top:0;margin-bottom:10px;">' + escHtml(modeTag) + '</div>' +
    quickBar +
    '<div id="senseiChatBox" style="max-height:34vh;overflow-y:auto;margin-bottom:10px;">' + msgsHtml + '</div>' +
    applyBtnHtml +
    '<div style="display:flex;gap:8px;align-items:center;">' +
    '<input class="fluid-input" id="senseiInput" style="font-size:14px;padding:8px 4px;" placeholder="Ex.: monta um treino de ombro e braços..." onkeydown="if(event.key===\'Enter\') askManaSensei()" />' +
    '<button class="secondary-btn" id="senseiMicBtn" style="width:40px;height:38px;padding:0;flex-shrink:0;font-size:16px;" onclick="voiceManaSensei()" title="Montar treino por voz">🎙️</button>' +
    '<button class="primary-btn" style="margin-top:0;width:auto;padding:0 16px;height:38px;font-size:12px;flex-shrink:0;" onclick="askManaSensei()">Enviar</button>' +
    '</div>'
  );
  var box = document.getElementById('senseiChatBox');
  if (box) box.scrollTop = box.scrollHeight;
}

function askManaSensei(presetQuestion) {
  var inp = document.getElementById('senseiInput');
  var q = (typeof presetQuestion === 'string' && presetQuestion.trim()) ? presetQuestion.trim() : (inp ? inp.value.trim() : '');
  if (!q) return;
  if (inp) inp.value = '';

  var chat = getSenseiChat();
  chat.push({ role: 'user', text: q });
  if (chat.length > 12) chat.splice(0, chat.length - 12);

  var cfg = getCloudCfg();
  if (!cfg.geminiKey || navigator.onLine === false) {
    chat.push({ role: 'sensei', text: buildLocalSenseiReply(q) });
    saveState();
    openAiCoachSheet();
    return;
  }

  chat.push({ role: 'sensei', text: 'Montando resposta...' });
  saveState();
  openAiCoachSheet();

  var day = state.days[state.activeDay];
  var todayCtx = day.short + ' (' + day.title + '): ' + day.exercises.map(function (e) {
    return e.name + (e.equip ? ' [' + e.equip + ']' : '') + ' ' + e.weight + 'kg';
  }).join('; ');

  var prompt =
    'Você é o ManaSensei, treinador do app ManaZone (treinos express de 4 exercícios, <35 min). ' +
    'Responda em português, direto e sem emojis.\n' +
    'Se o aluno pedir para montar/criar/trocar um treino, responda brevemente e inclua AO FINAL exatamente este bloco JSON válido:\n' +
    '---TREINO_JSON---\n' +
    '{"title":"Nome curto","subtitle":"Grupos","exercises":[{"name":"Exercicio","equip":"Halter|Barra|Máquina|Smith|Polia","anim":"press|shoulder|latraise|triceps|pulldown|row|curl|squat|hinge|legext|calf|hip|core","minReps":8,"maxReps":10,"restSec":90,"sets":3,"weight":20,"step":2}]}\n' +
    '---FIM_JSON---\n' +
    'Dia atual: ' + todayCtx + '\n' +
    'Pedido do aluno: ' + q;

  fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(cfg.geminiKey), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
  })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (data) {
      var raw = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;
      if (raw) {
        var extracted = tryExtractGeminiPlan(raw);
        if (extracted.plan) pendingSenseiPlan = extracted.plan;
        chat[chat.length - 1].text = extracted.cleanText;
      } else {
        chat[chat.length - 1].text = buildLocalSenseiReply(q);
      }
      saveState();
      if (document.getElementById('senseiChatBox')) openAiCoachSheet();
    })
    .catch(function () {
      chat[chat.length - 1].text = buildLocalSenseiReply(q);
      saveState();
      if (document.getElementById('senseiChatBox')) openAiCoachSheet();
    });
}
