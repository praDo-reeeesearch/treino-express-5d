/* Ranking, amigos e conquistas */
'use strict';

var RANKING_CACHE_KEY = 'manazone_ranking_cache_v1';

function computeCardioXp(r) {
  if (!r) return 0;
  var cType = r.cardioType || 'esteira';
  var km = Number(r.km) || 0;
  var mins = Number(r.mins) || parseFloat(String(r.duration || '0')) || 0;
  var base = 0;
  if (cType === 'bike') {
    base = 20 + Math.round(km * 4);
  } else if (cType === 'eliptico') {
    base = 25 + Math.round(km * 9);
  } else if (cType === 'escada') {
    var floors = Number(r.floors) || Math.round(km / 0.03);
    base = 25 + Math.round(floors * 1);
  } else if (cType === 'corda') {
    base = 25 + Math.round(mins * 3);
  } else {
    var paceSec = Number(r.paceSec) || ((km >= 0.5 && mins > 0) ? Math.round((mins * 60) / km) : 0);
    var paceBonus = (paceSec > 0 && paceSec <= 330) ? 15 : (paceSec > 0 && paceSec <= 390) ? 10 : (paceSec > 0 && paceSec <= 450) ? 5 : 0;
    base = 25 + Math.round(km * 12) + paceBonus;
  }
  var capped = Math.min(130, Math.max(0, base));
  return r.mob100 ? Math.min(140, capped + 15) : capped;
}

function computeUserRankingStats() {
  var workouts = state.history.filter(function (h) { return h.type === 'musculacao'; });
  var runs = state.history.filter(function (h) { return h.type === 'esteira'; });
  var totalKm = runs.reduce(function (a, r) { return a + (Number(r.km) || 0); }, 0);
  var workoutXp = workouts.reduce(function (acc, h) {
    if (typeof h.xpEarned === 'number') return acc + h.xpEarned;
    var leg = h.isLegDay || /(perna|inferior|lower)/i.test(String(h.title || ''));
    return acc + (leg ? 125 : 100) + Math.min(45, (Number(h.prsHit) || 0) * 15);
  }, 0);
  var runXp = runs.reduce(function (acc, r) {
    return acc + computeCardioXp(r);
  }, 0);
  var xp = workoutXp + runXp + ((state.quoteWeek || 0) * 200);
  var rk = getManaRank(xp);
  return {
    xp: xp,
    mana_rank: rk.name,
    workouts_count: workouts.length,
    runs_count: runs.length,
    total_km: Number(totalKm.toFixed(1))
  };
}

var TOP1_TITLES = [
  { id: 'Monarca', themeId: 'solo-leveling', bg: 'linear-gradient(135deg, rgba(88,28,135,0.72) 0%, rgba(10,6,22,0.88) 100%)', border: '#a855f7', accent: '#d8b4fe', glow: 'rgba(168,85,247,0.55)' },
  { id: 'Rei Mago', themeId: 'black-clover', bg: 'linear-gradient(135deg, rgba(161,98,7,0.72) 0%, rgba(18,8,6,0.88) 100%)', border: '#facc15', accent: '#fef08a', glow: 'rgba(250,204,21,0.55)' },
  { id: 'Visionário Divino', themeId: 'mashle', bg: 'linear-gradient(135deg, rgba(202,138,4,0.68) 0%, rgba(18,16,10,0.88) 100%)', border: '#fde047', accent: '#fef9c3', glow: 'rgba(253,224,71,0.52)' },
  { id: 'Egoísta', themeId: 'blue-lock', bg: 'linear-gradient(135deg, rgba(14,116,144,0.74) 0%, rgba(6,12,24,0.88) 100%)', border: '#38bdf8', accent: '#bae6fd', glow: 'rgba(56,189,248,0.55)' },
  { id: 'O Mais Honrado', themeId: 'jujutsu', bg: 'linear-gradient(135deg, rgba(91,33,182,0.74) 0%, rgba(10,8,24,0.88) 100%)', border: '#818cf8', accent: '#ddd6fe', glow: 'rgba(129,140,248,0.55)' },
  { id: 'Invencível Sob o Sol', themeId: 'vagabond', bg: 'linear-gradient(135deg, rgba(180,83,9,0.74) 0%, rgba(20,10,4,0.88) 100%)', border: '#f59e0b', accent: '#fde68a', glow: 'rgba(245,158,11,0.55)' },
  { id: 'O Mais Forte da Humanidade', themeId: 'aot', bg: 'linear-gradient(135deg, rgba(6,95,70,0.74) 0%, rgba(6,16,12,0.88) 100%)', border: '#10b981', accent: '#a7f3d0', glow: 'rgba(16,185,129,0.52)' },
  { id: 'Lorde Demônio', themeId: 'tensura', bg: 'linear-gradient(135deg, rgba(153,27,27,0.74) 0%, rgba(16,6,10,0.88) 100%)', border: '#ef4444', accent: '#fecaca', glow: 'rgba(239,68,68,0.55)' },
  { id: 'Rei dos Heróis', themeId: 'fate', bg: 'linear-gradient(135deg, rgba(161,98,7,0.76) 0%, rgba(20,14,4,0.88) 100%)', border: '#eab308', accent: '#fef08a', glow: 'rgba(234,179,8,0.58)' },
  { id: 'Hero X', themeId: 'hero-x', bg: 'linear-gradient(135deg, rgba(63,63,70,0.72) 0%, rgba(9,9,14,0.90) 100%)', border: '#f4f4f5', accent: '#ffffff', glow: 'rgba(244,244,245,0.48)' },
  { id: 'Apito Branco', themeId: 'made-in-abyss', bg: 'linear-gradient(135deg, rgba(113,113,122,0.66) 0%, rgba(14,14,12,0.90) 100%)', border: '#fef08a', accent: '#ffffff', glow: 'rgba(254,240,138,0.48)' },
  { id: 'Rei dos Sete Mares', themeId: 'magi', bg: 'linear-gradient(135deg, rgba(3,105,161,0.74) 0%, rgba(6,14,28,0.88) 100%)', border: '#0ea5e9', accent: '#bae6fd', glow: 'rgba(14,165,233,0.55)' },
  { id: 'Imperador da Zona', themeId: 'kuroko', bg: 'linear-gradient(135deg, rgba(159,18,57,0.74) 0%, rgba(18,6,12,0.88) 100%)', border: '#f43f5e', accent: '#fecdd3', glow: 'rgba(244,63,94,0.55)' }
];

function getTop1TitleTheme(titleId) {
  return TOP1_TITLES.find(function (t) { return t.id === titleId; }) || TOP1_TITLES[1];
}

function selectTop1Title(titleId) {
  var cfg = getCloudCfg();
  cfg.topTitle = titleId;
  saveState();
  pushRankingEntry(true);
  openRankingSheet();
  toast('Título de #1 definido: ' + titleId);
}

function pushRankingEntry(silent) {
  var cfg = getCloudCfg();
  if (!cfg.url || !cfg.anonKey || !cfg.accessToken || !cfg.userId) return Promise.resolve(false);
  if (navigator.onLine === false) return Promise.resolve(false);
  var st = computeUserRankingStats();
  var nick = (cfg.displayName || (cfg.userEmail ? cfg.userEmail.split('@')[0] : 'Mago')).slice(0, 16);
  var tag = (cfg.userTag || '0001').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || '0001';
  return supabaseFetchWithRefresh(cfg.url + '/rest/v1/manazone_ranking?on_conflict=user_id', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates'
    },
    body: JSON.stringify([{
      user_id: cfg.userId,
      display_name: nick,
      tag: tag,
      xp: st.xp,
      mana_rank: st.mana_rank,
      workouts_count: st.workouts_count,
      runs_count: st.runs_count,
      total_km: st.total_km,
      top_title: cfg.topTitle || 'Rei Mago',
      updated_at: new Date().toISOString()
    }])
  }).then(function (r) {
    if (r.ok) {
      if (!silent) toast('Placar atualizado (' + st.xp + ' XP)!');
      return true;
    }
    if (r.status === 401) {
      toast('Sessão expirada — saia e entre novamente em Minha Conta');
    }
    logAppError('RANK', 'HTTP ' + r.status + ' ao atualizar ranking', '');
    return false;
  }).catch(function (e) {
    logAppError('RANK', e && e.message ? e.message : 'erro rede', '');
    return false;
  });
}

var activeRankTab = 'global';

function getFriendsList() {
  if (!Array.isArray(state.friends)) state.friends = [];
  return state.friends;
}

function saveRankingDisplayName() {
  var cfg = getCloudCfg();
  var elN = document.getElementById('rankNickInput');
  var elT = document.getElementById('rankTagInput');
  if (elN) cfg.displayName = elN.value.trim().slice(0, 16) || 'Mago';
  if (elT) cfg.userTag = elT.value.trim().replace(/^#/, '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4) || '0001';
  saveState();
  pushRankingEntry(false);
  pushSupabaseSync(true);
  setTimeout(function () { openRankingSheet(activeRankTab); }, 350);
}

function addFriendByTag() {
  var cfg = getCloudCfg();
  var inp = document.getElementById('friendTagInput');
  var raw = (inp ? inp.value : '').trim();
  if (!raw || raw.indexOf('#') === -1) { toast('Use o formato Nick#TAG (ex.: Yami#0001)'); return; }
  if (!cfg.url || !cfg.anonKey) { toast('Configure o servidor Supabase em Nuvem'); return; }
  if (navigator.onLine === false) { toast('Sem conexão com a internet'); return; }
  var parts = raw.split('#');
  var fNick = parts[0].trim();
  var fTag = parts[1].trim().replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4);
  if (!fNick || !fTag) { toast('Formato inválido. Ex.: Felipe#0001'); return; }
  toast('Buscando ' + fNick + '#' + fTag + '...');
  fetch(cfg.url + '/rest/v1/manazone_ranking?display_name=ilike.' + encodeURIComponent(fNick) + '&tag=eq.' + encodeURIComponent(fTag) + '&select=user_id,display_name,tag,xp,mana_rank', {
    headers: { 'apikey': cfg.anonKey, 'Authorization': 'Bearer ' + getSupabaseAuthToken() }
  })
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (rows) {
      if (!Array.isArray(rows) || !rows.length) {
        toast('Jogador ' + fNick + '#' + fTag + ' não encontrado');
        return;
      }
      var found = rows[0];
      if (cfg.userId && found.user_id === cfg.userId) { toast('Esse é o seu próprio perfil!'); return; }
      var list = getFriendsList();
      if (list.some(function (f) { return f.user_id === found.user_id; })) {
        toast(found.display_name + '#' + found.tag + ' já está nos seus amigos');
        return;
      }
      list.push({ user_id: found.user_id, display_name: found.display_name, tag: found.tag || '0001' });
      saveState();
      pushSupabaseSync(true);
      toast(found.display_name + '#' + (found.tag || '0001') + ' adicionado aos amigos!');
      openRankingSheet('amigos');
    })
    .catch(function () { toast('Erro ao buscar jogador'); });
}

function removeFriend(uid) {
  state.friends = getFriendsList().filter(function (f) { return f.user_id !== uid; });
  saveState();
  pushSupabaseSync(true);
  openRankingSheet('amigos');
  toast('Amigo removido');
}

function renderRankingRows(rows, myUserId) {
  if (!Array.isArray(rows) || !rows.length) {
    return '<div class="empty-state">Nenhum jogador na Rankeada ainda. Faça login e finalize um treino para estrear o placar.</div>';
  }
  var cfg = getCloudCfg();
  var top1 = rows[0];
  var top1IsMe = !!(myUserId && top1 && top1.user_id === myUserId);
  var activeTitle = (top1IsMe && cfg.topTitle) ? cfg.topTitle : (top1.top_title || 'Rei Mago');
  var theme = getTop1TitleTheme(activeTitle);
  var topInit = String(top1.display_name || 'M').slice(0, 2).toUpperCase();

  var topArtList = (theme.themeId && themeGalleries[theme.themeId]) ? themeGalleries[theme.themeId] : [];
  var topBgUrl = (topArtList.length && topArtList[0] && topArtList[0].dataUrl) ? topArtList[0].dataUrl : '';

  var topCardHtml =
    '<div class="gjm-top1-wrap" style="--t1-border:' + theme.border + ';--t1-accent:' + theme.accent + ';--t1-glow:' + (theme.glow || theme.border) + ';">' +
    '<div class="gjm-top1-crown">' +
    '<svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M2 18h20L19 7l-4 5-3-7-3 7-4-5-3 11z"/></svg>' +
    '<span>#1 · ' + escHtml(activeTitle) + '</span>' +
    '</div>' +
    '<div class="gjm-top1-card">' +
    (topBgUrl ? '<img class="gjm-top1-bg" src="' + topBgUrl + '" alt="" />' : '') +
    '<div class="gjm-top1-scrim" style="background:' + theme.bg + ';"></div>' +
    '<span class="gjm-corner gjm-c-tl"></span><span class="gjm-corner gjm-c-tr"></span><span class="gjm-corner gjm-c-bl"></span><span class="gjm-corner gjm-c-br"></span>' +
    '<div style="position:relative;z-index:2;display:flex;align-items:center;gap:12px;">' +
    '<div style="width:46px;height:46px;border-radius:999px;background:rgba(0,0,0,0.62);border:2px solid ' + theme.border + ';box-shadow:0 0 14px ' + (theme.glow || theme.border) + ';display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;color:#ffffff;flex-shrink:0;">' + escHtml(topInit) + '</div>' +
    '<div style="min-width:0;flex:1;">' +
    '<div style="font-size:17px;font-weight:800;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escHtml(top1.display_name) + '<span style="font-size:11px;font-weight:600;color:' + theme.accent + ';opacity:0.9;">#' + escHtml(top1.tag || '0001') + '</span>' + (top1IsMe ? ' · VOCÊ' : '') + '</div>' +
    '<div style="font-size:11px;color:rgba(255,255,255,0.86);margin-top:2px;">' + escHtml(top1.mana_rank) + ' · ' + (top1.workouts_count || 0) + ' treinos · ' + (top1.total_km || 0) + ' km</div>' +
    '</div>' +
    '<div style="text-align:right;flex-shrink:0;">' +
    '<div class="num" style="font-size:18px;font-weight:800;color:' + theme.accent + ';">' + (top1.xp || 0) + '</div>' +
    '<div style="font-size:9px;font-weight:700;letter-spacing:0.1em;color:rgba(255,255,255,0.75);">MANA XP</div>' +
    '</div></div></div></div>';

  var titlePickerHtml = '';
  if (top1IsMe) {
    titlePickerHtml =
      '<div style="margin-bottom:12px;">' +
      '<div style="font-size:10px;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted);margin-bottom:6px;">Seu Título Exclusivo de #1</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:5px;">' +
      TOP1_TITLES.map(function (t) {
        var on = t.id === activeTitle;
        return '<button class="mini-chip' + (on ? ' active' : '') + '" style="flex:0 0 auto;height:26px;padding:0 10px;font-size:11px;' + (on ? ('border-color:' + t.border + ';color:' + t.accent + ';') : '') + '" onclick="selectTop1Title(\'' + t.id + '\')">' + escHtml(t.id) + '</button>';
      }).join('') +
      '</div></div>';
  }

  var otherCards = rows.slice(1).map(function (r, idx) {
    var pos = idx + 2;
    var isMe = myUserId && r.user_id === myUserId;
    var posCol = pos === 2 ? '#e4e4e7' : (pos === 3 ? '#fb923c' : 'var(--muted)');
    var borderCol = isMe ? 'var(--accent)' : (pos === 2 ? 'rgba(228,228,231,0.35)' : (pos === 3 ? 'rgba(251,146,60,0.35)' : 'var(--hairline)'));
    var init = String(r.display_name || 'M').slice(0, 2).toUpperCase();
    return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;margin-bottom:8px;border-radius:14px;background:' + (isMe ? 'rgba(var(--accent-rgb),0.14)' : 'rgba(255,255,255,0.04)') + ';border:1px solid ' + borderCol + ';">' +
      '<div style="display:flex;align-items:center;gap:10px;min-width:0;">' +
      '<span class="num" style="font-size:13px;font-weight:800;width:24px;color:' + posCol + ';">#' + pos + '</span>' +
      '<div style="width:30px;height:30px;border-radius:999px;background:rgba(0,0,0,0.45);border:1px solid ' + borderCol + ';display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#ffffff;flex-shrink:0;">' + escHtml(init) + '</div>' +
      '<div style="min-width:0;">' +
      '<div style="font-size:13px;font-weight:700;color:#ffffff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escHtml(r.display_name) + '<span style="font-size:11px;font-weight:500;color:var(--muted);">#' + escHtml(r.tag || '0001') + '</span>' + (isMe ? ' · VOCÊ' : '') + '</div>' +
      '<div style="font-size:11px;color:var(--muted);">' + escHtml(r.mana_rank) + ' · ' + (r.workouts_count || 0) + 'T · ' + (r.total_km || 0) + 'km</div>' +
      '</div></div>' +
      '<div class="num" style="font-size:13px;font-weight:700;color:var(--accent);flex-shrink:0;">' + (r.xp || 0) + ' XP</div>' +
      '</div>';
  }).join('');

  return topCardHtml + titlePickerHtml + otherCards;
}

function openRankingSheet(tab) {
  if (tab) activeRankTab = tab;
  var t = activeRankTab || 'global';
  var cfg = getCloudCfg();
  var st = computeUserRankingStats();
  var nick = cfg.displayName || (cfg.userEmail ? cfg.userEmail.split('@')[0] : 'Mago');
  var tag = cfg.userTag || '0001';
  var friends = getFriendsList();
  var cachedRows = [];
  try {
    var raw = safeGet(RANKING_CACHE_KEY);
    if (raw) cachedRows = JSON.parse(raw) || [];
  } catch (e) {}

  var tabsBar =
    '<div class="run-mode-row" style="padding:0 0 12px;border-top:none;">' +
    '<button class="mini-chip' + (t === 'global' ? ' active' : '') + '" onclick="openRankingSheet(\'global\')">Global</button>' +
    '<button class="mini-chip' + (t === 'amigos' ? ' active' : '') + '" onclick="openRankingSheet(\'amigos\')">Amigos (' + friends.length + ')</button>' +
    '<button class="mini-chip' + (t === 'perfil' ? ' active' : '') + '" onclick="openRankingSheet(\'perfil\')">Meu Perfil</button>' +
    '</div>';

  var xpRulesHtml =
    '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px;">' +
    '<span class="guide-tag">Superiores +100</span>' +
    '<span class="guide-tag" style="border-color:#facc15;color:#fde047;">Pernas +125</span>' +
    '<span class="guide-tag">PR +15 (máx 45)</span>' +
    '<span class="guide-tag">Corrida 25+12/km</span>' +
    '<span class="guide-tag">Semana 5/5 +200</span>' +
    '</div>';

  var bodyHtml = '';
  if (t === 'perfil') {
    var profileBox = (cfg.userId && cfg.accessToken)
      ? '<div class="sheet-sub" style="margin-top:0;margin-bottom:12px;">Seu ID para amigos: <b style="color:#ffffff;">' + escHtml(nick) + '#' + escHtml(tag) + '</b></div>' +
        '<div class="fluid-grid-2">' +
        '<div class="fluid-field"><label>Nick</label><input class="fluid-input" id="rankNickInput" maxlength="16" value="' + escHtml(nick) + '" placeholder="Seu nick" /></div>' +
        '<div class="fluid-field"><label>#TAG (até 4)</label><input class="fluid-input" id="rankTagInput" maxlength="4" value="' + escHtml(tag) + '" placeholder="0001" /></div>' +
        '</div>' +
        '<button class="primary-btn" style="margin-top:0;margin-bottom:10px;height:42px;font-size:13px;" onclick="saveRankingDisplayName()">Salvar Nick#TAG</button>'
      : '<button class="primary-btn" style="margin-top:0;margin-bottom:12px;height:42px;font-size:13px;" onclick="openAuthSheet(\'login\')">Entrar para criar seu Nick#TAG</button>';
    bodyHtml = xpRulesHtml + profileBox;
  } else if (t === 'amigos') {
    var friendIds = {};
    friends.forEach(function (f) { friendIds[f.user_id] = true; });
    if (cfg.userId) friendIds[cfg.userId] = true;
    var friendRows = cachedRows.filter(function (r) { return friendIds[r.user_id]; });
    var addBox =
      '<div style="display:flex;gap:8px;align-items:center;margin-bottom:12px;">' +
      '<input class="fluid-input" id="friendTagInput" style="font-size:14px;padding:6px 4px;" placeholder="Adicionar amigo (ex.: Yami#0001)" onkeydown="if(event.key===\'Enter\') addFriendByTag()" />' +
      '<button class="primary-btn" style="margin-top:0;width:auto;padding:0 14px;height:36px;font-size:12px;flex-shrink:0;" onclick="addFriendByTag()">Adicionar</button>' +
      '</div>';
    var manageList = friends.length
      ? '<div style="margin-top:8px;margin-bottom:10px;font-size:11px;color:var(--muted);">Amigos: ' +
        friends.map(function (f) {
          return '<span style="display:inline-flex;align-items:center;gap:4px;margin:2px 6px 2px 0;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid var(--hairline);color:#ffffff;">' +
            escHtml(f.display_name) + '#' + escHtml(f.tag || '0001') +
            ' <button onclick="removeFriend(\'' + f.user_id + '\')" style="color:var(--muted);font-weight:700;">×</button></span>';
        }).join('') + '</div>'
      : '';
    bodyHtml = addBox + '<div id="rankingListBox" style="max-height:38vh;overflow-y:auto;margin-bottom:8px;">' + renderRankingRows(friendRows, cfg.userId) + '</div>' + manageList;
  } else {
    bodyHtml = xpRulesHtml + '<div id="rankingListBox" style="max-height:42vh;overflow-y:auto;margin-bottom:12px;">' + renderRankingRows(cachedRows, cfg.userId) + '</div>';
  }

  openSheet(
    '<div class="sheet-title">Grandes Jogos Mágicos</div>' +
    '<div class="sheet-sub">Seu placar: <b style="color:#ffffff;">' + st.xp + ' XP</b> · ' + escHtml(st.mana_rank) + '</div>' +
    tabsBar +
    bodyHtml +
    '<button class="secondary-btn" onclick="closeSheet()">Fechar</button>'
  );

  if (t !== 'perfil' && cfg.url && cfg.anonKey && navigator.onLine !== false) {
    pushRankingEntry(true).then(function () {
      return supabaseFetchWithRefresh(cfg.url + '/rest/v1/manazone_ranking?select=user_id,display_name,tag,xp,mana_rank,workouts_count,runs_count,total_km,top_title&order=xp.desc&limit=50', {});
    })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (rows) {
        if (Array.isArray(rows)) {
          safeSet(RANKING_CACHE_KEY, JSON.stringify(rows));
          var box = document.getElementById('rankingListBox');
          if (box) {
            if (activeRankTab === 'amigos') {
              var fMap = {};
              getFriendsList().forEach(function (f) { fMap[f.user_id] = true; });
              if (cfg.userId) fMap[cfg.userId] = true;
              box.innerHTML = renderRankingRows(rows.filter(function (x) { return fMap[x.user_id]; }), cfg.userId);
            } else {
              box.innerHTML = renderRankingRows(rows, cfg.userId);
            }
          }
        }
      })
      .catch(function () {});
  }
}

/* ======================================================================
   GRIMÓRIO DE CONQUISTAS & MEDALHAS (RARIDADES RPG)
   ====================================================================== */
var ACH_RARITY = {
  comum:    { label: 'Comum',    col: '#d4d4d8', bg: 'rgba(212,212,216,0.10)' },
  rara:     { label: 'Rara',     col: '#38bdf8', bg: 'rgba(56,189,248,0.14)' },
  epica:    { label: 'Épica',    col: '#a855f7', bg: 'rgba(168,85,247,0.16)' },
  lendaria: { label: 'Lendária', col: '#facc15', bg: 'rgba(250,204,21,0.16)' },
  mitica:   { label: 'Mítica',   col: '#ef4444', bg: 'rgba(239,68,68,0.18)' }
};

function getAchievementsStatus() {
  var st = computeUserRankingStats();
  var prs = getRunPrStats();
  var workouts = state.history.filter(function (h) { return h.type === 'musculacao'; });
  var runs = state.history.filter(function (h) { return h.type === 'esteira'; });
  var totalPrs = workouts.reduce(function (a, h) { return a + (Number(h.prsHit) || 0); }, 0);
  var maxWeight = 0;
  state.days.forEach(function (d) {
    d.exercises.forEach(function (e) {
      if ((e.prWeight || e.weight || 0) > maxWeight) maxWeight = (e.prWeight || e.weight || 0);
    });
  });
  var hasMob100 = runs.some(function (r) { return !!r.mob100; });
  var weeks = state.quoteWeek || 0;
  var legDays = workouts.filter(function (h) { return h.isLegDay || /(perna|inferior|lower)/i.test(String(h.title || '')); }).length;
  var maxSessionVol = workouts.reduce(function (m, h) { return Math.max(m, Number(h.volumeKg) || 0); }, 0);
  var totalVol = workouts.reduce(function (a, h) { return a + (Number(h.volumeKg) || 0); }, 0);
  var stairsCnt = runs.filter(function (r) { return r.cardioType === 'escada'; }).length;
  var bikeCnt = runs.filter(function (r) { return r.cardioType === 'bike'; }).length;
  var ropeCnt = runs.filter(function (r) { return r.cardioType === 'corda'; }).length;
  var streetCnt = runs.filter(function (r) { return r.cardioType === 'corrida-rua'; }).length;
  var friendsCnt = getFriendsList().length;

  var defs = [
    // Comuns
    { id: 'first_w', name: 'Primeiro Despertar', desc: 'Conclua 1 treino de força', rarity: 'comum', cur: Math.min(1, workouts.length), goal: 1, icon: 'sword' },
    { id: 'first_c', name: 'Ritmo de Hakone', desc: 'Registre 1 sessão de Cardio', rarity: 'comum', cur: Math.min(1, runs.length), goal: 1, icon: 'bolt' },
    { id: 'w_5', name: 'Série Perfeita', desc: 'Conclua 5 treinos de força', rarity: 'comum', cur: Math.min(5, workouts.length), goal: 5, icon: 'sword' },
    { id: 'friend_1', name: 'Esquadrão Reunido', desc: 'Adicione 1 amigo na Rankeada', rarity: 'comum', cur: Math.min(1, friendsCnt), goal: 1, icon: 'shield' },

    // Raras
    { id: 'week_1', name: 'Disciplina Semanal', desc: 'Feche 1 semana completa (5/5)', rarity: 'rara', cur: Math.min(1, weeks), goal: 1, icon: 'shield' },
    { id: 'pr_1', name: 'Quebra de Limites', desc: 'Bata seu 1º PR de carga', rarity: 'rara', cur: Math.min(1, totalPrs), goal: 1, icon: 'flame' },
    { id: 'w_10', name: 'Cavaleiro de Ferro', desc: 'Conclua 10 treinos de força', rarity: 'rara', cur: Math.min(10, workouts.length), goal: 10, icon: 'shield' },
    { id: 'leg_5', name: 'Dia de Perna Sagrado', desc: 'Faça 5 treinos de Pernas', rarity: 'rara', cur: Math.min(5, legDays), goal: 5, icon: 'flame' },
    { id: 'vol_5k', name: 'Tonelada de Aço', desc: 'Mova 5.000 kg em 1 treino', rarity: 'rara', cur: Math.min(5000, Math.round(maxSessionVol)), goal: 5000, icon: 'shield' },
    { id: 'sub6', name: 'Caçador de Pace', desc: 'Corra abaixo de 6:00/km', rarity: 'rara', cur: (prs.bestPaceSec && prs.bestPaceSec <= 360) ? 1 : 0, goal: 1, icon: 'bolt' },
    { id: 'stairs_3', name: 'Escalador da Torre', desc: 'Faça 3 sessões na Escada', rarity: 'rara', cur: Math.min(3, stairsCnt), goal: 3, icon: 'bolt' },
    { id: 'bike_3', name: 'Rei da Montanha', desc: 'Faça 3 sessões na Bicicleta', rarity: 'rara', cur: Math.min(3, bikeCnt), goal: 3, icon: 'bolt' },
    { id: 'rope_3', name: 'Ritmo do Ringue', desc: 'Faça 3 sessões de Pular Corda', rarity: 'rara', cur: Math.min(3, ropeCnt), goal: 3, icon: 'flame' },
    { id: 'street_3', name: 'Corredor das Ruas', desc: 'Faça 3 corridas na Rua', rarity: 'rara', cur: Math.min(3, streetCnt), goal: 3, icon: 'bolt' },

    // Épicas
    { id: 'sub5', name: 'Corredor Sub-5', desc: 'Corra abaixo de 5:00/km', rarity: 'epica', cur: (prs.bestPaceSec && prs.bestPaceSec <= 300) ? 1 : 0, goal: 1, icon: 'bolt' },
    { id: 'mash_100', name: 'Força de Mash', desc: 'Atinja 100 kg em um exercício', rarity: 'epica', cur: Math.min(100, Math.round(maxWeight)), goal: 100, icon: 'shield' },
    { id: 'km_25', name: 'Maratonista da Zona', desc: 'Acumule 25 km no Cardio', rarity: 'epica', cur: Math.min(25, Math.round(st.total_km)), goal: 25, icon: 'flame' },
    { id: 'mob_100', name: '100% Determinação', desc: 'Atinja 100% no Mob Psycho BPM', rarity: 'epica', cur: hasMob100 ? 1 : 0, goal: 1, icon: 'bolt' },
    { id: 'leg_15', name: 'Pilares de Aço', desc: 'Faça 15 treinos de Pernas', rarity: 'epica', cur: Math.min(15, legDays), goal: 15, icon: 'shield' },
    { id: 'pr_5', name: 'Caçador de Recordes', desc: 'Bata 5 PRs de carga', rarity: 'epica', cur: Math.min(5, totalPrs), goal: 5, icon: 'flame' },
    { id: 'w_50', name: 'Sem Desculpas', desc: 'Conclua 50 treinos de força', rarity: 'epica', cur: Math.min(50, workouts.length), goal: 50, icon: 'sword' },

    // Lendárias
    { id: 'w_25', name: 'Veterano da Mana', desc: 'Conclua 25 treinos de força', rarity: 'lendaria', cur: Math.min(25, workouts.length), goal: 25, icon: 'crown' },
    { id: 'week_4', name: 'Ciclo Inquebrável', desc: 'Feche 4 semanas completas', rarity: 'lendaria', cur: Math.min(4, weeks), goal: 4, icon: 'crown' },
    { id: 'pr_15', name: 'Sem Limitador', desc: 'Bata 15 PRs de carga', rarity: 'lendaria', cur: Math.min(15, totalPrs), goal: 15, icon: 'flame' },
    { id: 'vol_100k', name: 'Titã Colossal', desc: 'Mova 100.000 kg acumulados', rarity: 'lendaria', cur: Math.min(100000, Math.round(totalVol)), goal: 100000, icon: 'shield' },
    { id: 'km_100', name: '100 KM na Conta', desc: 'Acumule 100 km no Cardio', rarity: 'lendaria', cur: Math.min(100, Math.round(st.total_km)), goal: 100, icon: 'bolt' },
    { id: 'sub430', name: 'Fôlego de Hakone', desc: 'Corra abaixo de 4:30/km', rarity: 'lendaria', cur: (prs.bestPaceSec && prs.bestPaceSec <= 270) ? 1 : 0, goal: 1, icon: 'crown' },

    // Míticas
    { id: 'xp_5000', name: 'Lenda da ManaZone', desc: 'Alcance 5.000 XP totais', rarity: 'mitica', cur: Math.min(5000, st.xp), goal: 5000, icon: 'crown' },
    { id: 'w_100', name: 'Centurião da Mana', desc: 'Conclua 100 treinos de força', rarity: 'mitica', cur: Math.min(100, workouts.length), goal: 100, icon: 'crown' },
    { id: 'xp_10000', name: 'Rei Mago Supremo', desc: 'Alcance 10.000 XP totais', rarity: 'mitica', cur: Math.min(10000, st.xp), goal: 10000, icon: 'crown' }
  ];
  defs.forEach(function (d) { d.unlocked = d.cur >= d.goal; d.pct = Math.round((d.cur / Math.max(1, d.goal)) * 100); });
  return defs;
}

function achIconSvg(kind, col) {
  if (kind === 'crown') return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 18h20L19 7l-4 5-3-7-3 7-4-5-3 11z"/></svg>';
  if (kind === 'shield') return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>';
  if (kind === 'bolt') return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>';
  if (kind === 'flame') return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c1 4-2 6-2 10a4 4 0 0 0 8 0c0-4-3-7-6-10z"/></svg>';
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + col + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15 9 22 9.5 16.5 14 18.2 21 12 17.2 5.8 21 7.5 14 2 9.5 9 9 12 2"/></svg>';
}

var activeAchFilter = 'all';

function openAchievementsSheet(filter) {
  if (filter) activeAchFilter = filter;
  var f = activeAchFilter || 'all';
  var all = getAchievementsStatus();
  var unlockedCount = all.filter(function (a) { return a.unlocked; }).length;
  var filtered = all.filter(function (a) {
    if (f === 'unlocked') return a.unlocked;
    if (f === 'locked') return !a.unlocked;
    return true;
  });

  var filterBar =
    '<div class="run-mode-row" style="padding:0 0 12px;border-top:none;">' +
    '<button class="mini-chip' + (f === 'all' ? ' active' : '') + '" onclick="openAchievementsSheet(\'all\')">Todas (' + all.length + ')</button>' +
    '<button class="mini-chip' + (f === 'unlocked' ? ' active' : '') + '" onclick="openAchievementsSheet(\'unlocked\')">Ganhas (' + unlockedCount + ')</button>' +
    '<button class="mini-chip' + (f === 'locked' ? ' active' : '') + '" onclick="openAchievementsSheet(\'locked\')">Faltam (' + (all.length - unlockedCount) + ')</button>' +
    '</div>';

  var gridHtml = filtered.length
    ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;max-height:46vh;overflow-y:auto;margin-bottom:12px;">' +
      filtered.map(function (a) {
        var r = ACH_RARITY[a.rarity] || ACH_RARITY.comum;
        var op = a.unlocked ? '1' : '0.52';
        var border = a.unlocked ? ('1.5px solid ' + r.col) : '1px solid var(--hairline)';
        var bg = a.unlocked ? r.bg : 'rgba(255,255,255,0.03)';
        return '<div style="padding:11px 10px;border-radius:14px;background:' + bg + ';border:' + border + ';opacity:' + op + ';display:flex;flex-direction:column;justify-content:space-between;gap:6px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
          '<div style="width:32px;height:32px;border-radius:999px;background:rgba(0,0,0,0.45);border:1px solid ' + (a.unlocked ? r.col : 'var(--hairline)') + ';display:flex;align-items:center;justify-content:center;">' + achIconSvg(a.icon, a.unlocked ? r.col : 'rgba(255,255,255,0.45)') + '</div>' +
          '<span style="font-size:9px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;color:' + r.col + ';">' + r.label + '</span>' +
          '</div>' +
          '<div>' +
          '<div style="font-size:12px;font-weight:700;color:#ffffff;line-height:1.25;">' + escHtml(a.name) + '</div>' +
          '<div style="font-size:10px;color:var(--muted);margin-top:2px;line-height:1.3;">' + escHtml(a.desc) + '</div>' +
          '</div>' +
          '<div>' +
          '<div class="rank-bar-track" style="height:4px;margin-bottom:3px;"><div class="rank-bar-fill" style="width:' + a.pct + '%;background:' + r.col + ';"></div></div>' +
          '<div class="num" style="font-size:10px;color:' + (a.unlocked ? r.col : 'var(--muted)') + ';text-align:right;font-weight:700;">' + (a.unlocked ? 'CONQUISTADA' : (a.cur + ' / ' + a.goal)) + '</div>' +
          '</div></div>';
      }).join('') + '</div>'
    : '<div class="empty-state" style="margin-bottom:12px;">Nenhuma conquista neste filtro ainda.</div>';

  var totalPct = Math.round((unlockedCount / all.length) * 100);
  openSheet(
    '<div class="sheet-title">Grimório de Conquistas</div>' +
    '<div class="sheet-sub" style="margin-top:0;margin-bottom:8px;">Progresso: <b style="color:#ffffff;">' + unlockedCount + '/' + all.length + '</b> medalhas (' + totalPct + '%)</div>' +
    '<div class="rank-bar-track" style="margin-bottom:12px;"><div class="rank-bar-fill" style="width:' + totalPct + '%"></div></div>' +
    filterBar +
    gridHtml +
    '<button class="secondary-btn" onclick="closeSheet()">Fechar</button>'
  );
}

function closeSheet() {
  document.getElementById('sheetBackdrop').classList.remove('open');
}
