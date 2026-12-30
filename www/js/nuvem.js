/* Login e sincronização com o Supabase */
'use strict';

/* ======================================================================
   SYNC SUPABASE (REST API) & COACH IA (LOCAL + GEMINI)
   ====================================================================== */
var DEFAULT_SUPABASE_URL = 'https://jeqgtygbhzayweahflcy.supabase.co';
var DEFAULT_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImplcWd0eWdiaHpheXdlYWhmbGN5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1MTg5OTAsImV4cCI6MjExNDA5NDk5MH0.msrAAjC7ZLAwEyYEVCKpcPcebINFj3GxOR6zqqoXEtA';

function getCloudCfg() {
  if (!state.cloudSync || typeof state.cloudSync !== 'object') {
    state.cloudSync = { url: DEFAULT_SUPABASE_URL, anonKey: DEFAULT_SUPABASE_ANON_KEY, profileId: 'principal', lastSyncAt: '', geminiKey: '' };
  }
  if (!state.cloudSync.url) state.cloudSync.url = DEFAULT_SUPABASE_URL;
  if (!state.cloudSync.anonKey) state.cloudSync.anonKey = DEFAULT_SUPABASE_ANON_KEY;
  return state.cloudSync;
}

var SUPABASE_SQL_SNIPPET =
  'create table if not exists public.manazone_sync (\n' +
  '  profile_id text primary key,\n' +
  '  payload jsonb not null,\n' +
  '  updated_at timestamptz default now()\n' +
  ');\n' +
  'alter table public.manazone_sync enable row level security;\n' +
  'drop policy if exists "manazone_open_sync" on public.manazone_sync;\n' +
  'drop policy if exists "manazone_user_sync" on public.manazone_sync;\n' +
  'create policy "manazone_user_sync" on public.manazone_sync for all using (auth.uid()::text = profile_id) with check (auth.uid()::text = profile_id);\n\n' +
  'create table if not exists public.manazone_ranking (\n' +
  '  user_id text primary key,\n' +
  '  display_name text not null,\n' +
  '  tag text not null default \'0001\',\n' +
  '  xp integer not null default 0,\n' +
  '  mana_rank text not null default \'Aprendiz de Mana\',\n' +
  '  workouts_count integer not null default 0,\n' +
  '  runs_count integer not null default 0,\n' +
  '  total_km numeric(6,1) not null default 0,\n' +
  '  top_title text not null default \'Rei Mago\',\n' +
  '  updated_at timestamptz default now()\n' +
  ');\n' +
  'alter table public.manazone_ranking add column if not exists top_title text not null default \'Rei Mago\';\n' +
  'alter table public.manazone_ranking add column if not exists tag text not null default \'0001\';\n' +
  'alter table public.manazone_ranking enable row level security;\n' +
  'drop policy if exists "manazone_rank_read" on public.manazone_ranking;\n' +
  'drop policy if exists "manazone_rank_write" on public.manazone_ranking;\n' +
  'create policy "manazone_rank_read" on public.manazone_ranking for select using (true);\n' +
  'create policy "manazone_rank_write" on public.manazone_ranking for all using (auth.uid()::text = user_id) with check (auth.uid()::text = user_id);';

function normalizeAuthIdentifier(rawInput) {
  var clean = String(rawInput || '').trim();
  if (clean.indexOf('@') !== -1) return { email: clean.toLowerCase(), nick: clean.split('@')[0].slice(0, 16) };
  var slug = clean.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9._-]/g, '');
  if (!slug) return { email: '', nick: '' };
  return { email: slug + '@manazone.app', nick: clean.slice(0, 16) };
}

function openAuthSheet(mode) {
  var cfg = getCloudCfg();
  if (cfg.userEmail && cfg.accessToken) {
    var shownNick = cfg.displayName || cfg.userEmail.split('@')[0];
    var shownTag = cfg.userTag || '0001';
    openSheet(
      '<div class="sheet-title">Minha Conta</div>' +
      '<div class="sheet-sub">Conectado como <b style="color:#ffffff;">' + escHtml(shownNick) + '#' + escHtml(shownTag) + '</b>.<br/>Seus treinos e sua pontuação na Rankeada sincronizam automaticamente.</div>' +
      '<div class="sheet-actions-row" style="margin-top:0;margin-bottom:10px;">' +
      '<button class="primary-btn" style="margin-top:0;height:42px;font-size:13px;" onclick="pushSupabaseSync(false)">Enviar p/ Nuvem</button>' +
      '<button class="secondary-btn" style="height:42px;" onclick="pullSupabaseSync()">Baixar da Nuvem</button>' +
      '</div>' +
      '<button class="secondary-btn" onclick="doSupabaseLogout()">Sair da Conta</button>'
    );
    return;
  }
  var isSignup = (mode === 'signup');
  var missingCfg = (!cfg.url || !cfg.anonKey);
  openSheet(
    '<div class="sheet-title">' + (isSignup ? 'Criar Conta' : 'Entrar no ManaZone') + '</div>' +
    '<div class="run-mode-row" style="padding:0 0 12px;border-top:none;">' +
    '<button class="mini-chip' + (!isSignup ? ' active' : '') + '" onclick="openAuthSheet(\'login\')">Entrar</button>' +
    '<button class="mini-chip' + (isSignup ? ' active' : '') + '" onclick="openAuthSheet(\'signup\')">Criar Conta</button>' +
    '</div>' +
    (missingCfg ? '<div class="guide-note" style="margin-bottom:12px;">Configure primeiro a URL e Anon Key do Supabase em <b>Servidor Supabase &amp; Gemini</b>.</div>' : '') +
    '<div class="fluid-field"><label>Usuário (Nick)</label><input class="fluid-input" id="authEmail" type="text" autocomplete="username" placeholder="ex.: felipe" /></div>' +
    '<div class="fluid-field"><label>Senha (mín. 6 caracteres)</label><input class="fluid-input" id="authPass" type="password" autocomplete="' + (isSignup ? 'new-password' : 'current-password') + '" placeholder="••••••••" /></div>' +
    '<button class="primary-btn" style="margin-top:0;margin-bottom:10px;height:44px;" onclick="' + (isSignup ? 'doSupabaseSignup()' : 'doSupabaseLogin()') + '">' + (isSignup ? 'Criar Conta' : 'Entrar') + '</button>' +
    (missingCfg ? '<button class="secondary-btn" onclick="openCloudSyncSheet()">Configurar Servidor Supabase</button>' : '')
  );
}

function doSupabaseLogin() {
  var cfg = getCloudCfg();
  if (!cfg.url || !cfg.anonKey) { toast('Configure a URL e Anon Key do Supabase'); openCloudSyncSheet(); return; }
  if (navigator.onLine === false) { toast('Sem conexão com a internet'); return; }
  var idObj = normalizeAuthIdentifier((document.getElementById('authEmail') || {}).value);
  var password = ((document.getElementById('authPass') || {}).value || '');
  if (!idObj.email || password.length < 6) { toast('Informe usuário e senha (mín. 6 caracteres)'); return; }
  toast('Entrando...');
  fetch(cfg.url + '/auth/v1/token?grant_type=password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'apikey': cfg.anonKey },
    body: JSON.stringify({ email: idObj.email, password: password })
  })
    .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
    .then(function (res) {
      if (!res.ok || !res.data || !res.data.access_token) {
        toast((res.data && (res.data.error_description || res.data.msg)) || 'Usuário ou senha inválidos');
        return;
      }
      cfg.accessToken = res.data.access_token;
      cfg.refreshToken = res.data.refresh_token || '';
      cfg.userId = (res.data.user && res.data.user.id) ? res.data.user.id : cfg.profileId;
      cfg.userEmail = (res.data.user && res.data.user.email) ? res.data.user.email : idObj.email;
      if (!cfg.displayName) cfg.displayName = idObj.nick;
      cfg.profileId = cfg.userId;
      saveState();
      toast('Bem-vindo, ' + (cfg.displayName || idObj.nick) + '!');
      closeSheet();
      pullSupabaseSync(true);
    })
    .catch(function () { toast('Erro de rede ao entrar'); });
}

function doSupabaseSignup() {
  var cfg = getCloudCfg();
  if (!cfg.url || !cfg.anonKey) { toast('Configure a URL e Anon Key do Supabase'); openCloudSyncSheet(); return; }
  if (navigator.onLine === false) { toast('Sem conexão com a internet'); return; }
  var idObj = normalizeAuthIdentifier((document.getElementById('authEmail') || {}).value);
  var password = ((document.getElementById('authPass') || {}).value || '');
  if (!idObj.email || password.length < 6) { toast('Informe usuário e senha (mín. 6 caracteres)'); return; }
  toast('Criando conta...');
  fetch(cfg.url + '/auth/v1/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'apikey': cfg.anonKey },
    body: JSON.stringify({ email: idObj.email, password: password })
  })
    .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
    .then(function (res) {
      if (!res.ok) {
        toast((res.data && (res.data.msg || res.data.error_description)) || 'Não foi possível criar conta');
        return;
      }
      if (res.data && res.data.access_token) {
        cfg.accessToken = res.data.access_token;
        cfg.refreshToken = res.data.refresh_token || '';
        cfg.userId = (res.data.user && res.data.user.id) ? res.data.user.id : cfg.profileId;
        cfg.userEmail = (res.data.user && res.data.user.email) ? res.data.user.email : idObj.email;
        cfg.displayName = idObj.nick;
        cfg.profileId = cfg.userId;
        saveState();
        toast('Conta ' + idObj.nick + ' criada e conectada!');
        closeSheet();
        pushSupabaseSync(true);
        pushRankingEntry(true);
      } else {
        toast('Desative "Confirm email" no painel do Supabase para entrar sem e-mail.');
        openAuthSheet('login');
      }
    })
    .catch(function () { toast('Erro de rede ao criar conta'); });
}

function doSupabaseLogout() {
  var cfg = getCloudCfg();
  cfg.accessToken = '';
  cfg.refreshToken = '';
  cfg.userId = '';
  cfg.userEmail = '';
  saveState();
  closeSheet();
  toast('Você saiu da conta (dados locais mantidos)');
}

function getSupabaseAuthToken() {
  var cfg = getCloudCfg();
  return cfg.accessToken || cfg.anonKey;
}

function refreshSupabaseToken() {
  var cfg = getCloudCfg();
  if (!cfg.url || !cfg.anonKey || !cfg.refreshToken) return Promise.resolve(false);
  return fetch(cfg.url + '/auth/v1/token?grant_type=refresh_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'apikey': cfg.anonKey },
    body: JSON.stringify({ refresh_token: cfg.refreshToken })
  })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (data) {
      if (data && data.access_token) {
        cfg.accessToken = data.access_token;
        if (data.refresh_token) cfg.refreshToken = data.refresh_token;
        saveState();
        return true;
      }
      return false;
    })
    .catch(function () { return false; });
}

function supabaseFetchWithRefresh(url, opts) {
  var cfg = getCloudCfg();
  var makeReq = function () {
    var o = Object.assign({}, opts || {});
    o.headers = Object.assign({}, (opts && opts.headers) || {}, {
      'apikey': cfg.anonKey,
      'Authorization': 'Bearer ' + getSupabaseAuthToken()
    });
    return fetch(url, o);
  };
  return makeReq().then(function (res) {
    if (res.status === 401 && cfg.refreshToken) {
      return refreshSupabaseToken().then(function (ok) {
        return ok ? makeReq() : res;
      });
    }
    return res;
  });
}

function getSupabaseSyncProfileId() {
  var cfg = getCloudCfg();
  return cfg.userId || cfg.profileId || 'principal';
}

function openCloudSyncSheet() {
  var cfg = getCloudCfg();
  openSheet(
    '<div class="sheet-title">ManaSensei IA (Opcional)</div>' +
    '<div class="sheet-sub">O servidor do ManaZone já está conectado automaticamente. Se quiser ativar respostas avançadas do ManaSensei online, cole sua chave gratuita da Gemini API abaixo.</div>' +
    '<div class="fluid-field"><label>Chave Gemini API</label><input class="fluid-input" id="sbGemini" type="password" value="' + escHtml(cfg.geminiKey || '') + '" placeholder="AIza..." /></div>' +
    '<button class="primary-btn" style="margin-top:0;height:44px;" onclick="readCloudCfgFromInputs();closeSheet();toast(\'Chave Gemini salva!\');">Salvar</button>'
  );
}

function readCloudCfgFromInputs() {
  var cfg = getCloudCfg();
  var u = document.getElementById('sbUrl');
  var k = document.getElementById('sbKey');
  var p = document.getElementById('sbProfile');
  var g = document.getElementById('sbGemini');
  if (u) cfg.url = u.value.trim().replace(/\/+$/, '');
  if (k) cfg.anonKey = k.value.trim();
  if (p) cfg.profileId = (p.value.trim() || 'principal').toLowerCase().replace(/[^a-z0-9_-]/g, '');
  if (g) cfg.geminiKey = g.value.trim();
  saveState();
  return cfg;
}

function copySupabaseSql() {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(SUPABASE_SQL_SNIPPET).then(function () {
      toast('SQL copiado! Cole no SQL Editor do Supabase');
    }).catch(function () { toast('Não foi possível copiar'); });
  } else {
    toast('Clipboard indisponível');
  }
}

function pushSupabaseSync(silent) {
  var cfg = getCloudCfg();
  if (!cfg.url || !cfg.anonKey || !cfg.profileId) {
    if (!silent) toast('Preencha URL e Anon Key do Supabase');
    return;
  }
  if (navigator.onLine === false) {
    if (!silent) toast('Offline: será enviado quando voltar o sinal');
    return;
  }
  var endpoint = cfg.url + '/rest/v1/manazone_sync?on_conflict=profile_id';
  var syncId = getSupabaseSyncProfileId();
  var payloadCopy = clone(state);
  if (payloadCopy.cloudSync) payloadCopy.cloudSync = { profileId: syncId };
  if (!silent) toast('Enviando backup para o Supabase...');
  supabaseFetchWithRefresh(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Prefer': 'resolution=merge-duplicates'
    },
    body: JSON.stringify([{ profile_id: syncId, payload: payloadCopy, updated_at: new Date().toISOString() }])
  })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      cfg.lastSyncAt = new Date().toLocaleString('pt-BR');
      saveState();
      if (!silent) toast('Sincronizado com o Supabase!');
    })
    .catch(function (err) {
      if (!silent) toast('Erro no sync (' + (err && err.message ? err.message : 'rede') + ')');
    });
}

function pullSupabaseSync(silent) {
  var cfg = getCloudCfg();
  if (!cfg.url || !cfg.anonKey) {
    if (!silent) toast('Preencha URL e Anon Key do Supabase');
    return;
  }
  if (navigator.onLine === false) { if (!silent) toast('Sem conexão com a internet'); return; }
  var syncId = getSupabaseSyncProfileId();
  var endpoint = cfg.url + '/rest/v1/manazone_sync?profile_id=eq.' + encodeURIComponent(syncId) + '&select=payload,updated_at';
  if (!silent) toast('Baixando dados da nuvem...');
  supabaseFetchWithRefresh(endpoint, {})
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (rows) {
      if (!Array.isArray(rows) || !rows.length || !rows[0].payload) {
        toast('Nenhum backup encontrado para "' + cfg.profileId + '"');
        return;
      }
      var remote = rows[0].payload;
      if (remote && Array.isArray(remote.days) && remote.days.length >= 1) {
        remote.cloudSync = cfg;
        remote.cloudSync.lastSyncAt = new Date().toLocaleString('pt-BR');
        state = remote;
        ensureSetWeights(state.days);
        saveState();
        applyActiveBackground(false);
        renderWorkout();
        renderTreadmill();
        renderHistory();
        closeSheet();
        toast('Dados restaurados do Supabase!');
      } else {
        toast('Formato inválido na nuvem');
      }
    })
    .catch(function (err) {
      toast('Erro ao baixar (' + (err && err.message ? err.message : 'rede') + ')');
    });
}

function saveAndPushSupabase() { readCloudCfgFromInputs(); pushSupabaseSync(false); }
function saveAndPullSupabase() { readCloudCfgFromInputs(); pullSupabaseSync(); }
