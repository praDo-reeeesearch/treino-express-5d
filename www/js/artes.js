/* Manifesto de artes, sincronização e aviso de atualização */
'use strict';

/* ======================================================================
   CARREGAMENTO AUTOMÁTICO DAS ARTES LOCAIS (www/artes-manifest.js)
   ====================================================================== */
function formatArtNameFromUrl(url) {
  try {
    var raw = String(url || '').split('/').pop() || 'Arte';
    var dec = decodeURIComponent(raw);
    var clean = dec.replace(/\.[^/.]+$/, '').replace(/[_#]+/g, ' ').replace(/\s+/g, ' ').trim();
    return (clean || 'Arte').slice(0, 24);
  } catch (e) {
    return 'Arte';
  }
}

function hydrateBundledArtColor(themeId, item) {
  if (!item || item._colorExtracted || !item.dataUrl) return;
  item._colorExtracted = true;
  var theme = THEMES[themeId] || THEMES['black-clover'];
  var img = new Image();
  img.onload = function () {
    var col = extractVibrantColor(img, theme);
    item.accent = col.accent;
    item.rgb = col.rgb;
    item.text = col.text;
    var activeItem = getActiveArtItem();
    if (getActiveThemeId() === themeId && activeItem && activeItem.id === item.id) {
      document.documentElement.style.setProperty('--accent', item.accent);
      document.documentElement.style.setProperty('--accent-rgb', item.rgb);
      document.documentElement.style.setProperty('--accent-text', item.text);
    }
    if (document.getElementById('sheetBackdrop').classList.contains('open') && getActiveThemeId() === themeId) {
      openGallerySheet();
    }
  };
  img.src = item.dataUrl;
}

var APP_BUILD = 921;
var APP_VERSION = '9.2.1';
var DEFAULT_CLOUD_BASE = 'https://prado-reeeesearch.github.io/treino-express-5d/';
var CLOUD_MANIFEST_CACHE_KEY = 'manazone_cloud_manifest_v1';

function mergeManifestObject(manifest, baseUrl) {
  if (!manifest || typeof manifest !== 'object') return 0;
  var added = 0;
  Object.keys(manifest).forEach(function (folderKey) {
    var themeId = FOLDER_TO_THEME[folderKey] || folderKey;
    if (!THEMES[themeId]) return;
    var theme = THEMES[themeId];
    var entries = Array.isArray(manifest[folderKey]) ? manifest[folderKey] : [];
    var existingNames = {};
    (themeGalleries[themeId] || []).forEach(function (it) {
      existingNames[it.dataUrl] = true;
      if (it.name) existingNames['n:' + it.name.toLowerCase()] = true;
    });

    entries.forEach(function (entry, idx) {
      var isObj = entry && typeof entry === 'object';
      var rawUrl = isObj ? entry.url : entry;
      if (!rawUrl) return;
      var url = rawUrl;
      if (baseUrl && /^\.\//.test(rawUrl)) {
        url = baseUrl.replace(/\/+$/, '') + '/' + rawUrl.replace(/^\.\//, '');
      }
      var thumb = (isObj && entry.thumb) ? entry.thumb : '';
      if (thumb && baseUrl) thumb = baseUrl.replace(/\/+$/, '') + '/' + thumb.replace(/^\.\//, '');
      var artName = (isObj && entry.name) ? entry.name : formatArtNameFromUrl(url);
      if (existingNames[url] || existingNames['n:' + artName.toLowerCase()]) return;
      var hasPrecomputed = !!(isObj && entry.accent && entry.rgb);
      var item = {
        id: (baseUrl ? 'c_' : 'b_') + themeId + '_' + idx + '_' + artName.slice(0, 8),
        name: artName,
        dataUrl: url,
        thumbUrl: thumb,
        accent: hasPrecomputed ? entry.accent : theme.accent,
        rgb: hasPrecomputed ? entry.rgb : theme.rgb,
        text: (isObj && entry.text) ? entry.text : theme.text,
        luma: (isObj && typeof entry.luma === 'number') ? entry.luma : 90,
        bundled: true,
        cloud: !!baseUrl,
        _colorExtracted: hasPrecomputed
      };
      themeGalleries[themeId].push(item);
      existingNames[url] = true;
      existingNames['n:' + artName.toLowerCase()] = true;
      added++;
      if (!hasPrecomputed) hydrateBundledArtColor(themeId, item);
    });
  });
  return added;
}

function loadBundledManifestArts() {
  var manifest = (typeof window !== 'undefined' && window.ARTES_MANIFEST) ? window.ARTES_MANIFEST : null;
  mergeManifestObject(manifest, '');
  try {
    var cachedRaw = safeGet(CLOUD_MANIFEST_CACHE_KEY);
    if (cachedRaw) {
      var cached = JSON.parse(cachedRaw);
      if (cached && cached.manifest && cached.baseUrl) {
        mergeManifestObject(cached.manifest, cached.baseUrl);
      }
    }
  } catch (e) {}
}

function syncCloudArts(silent) {
  if (typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    if (!silent) toast('Sem conexão com a internet');
    return;
  }
  var base = (state && state.cloudBaseUrl) ? state.cloudBaseUrl : DEFAULT_CLOUD_BASE;
  var manifestUrl = base.replace(/\/+$/, '') + '/artes-manifest.json?t=' + Date.now();
  if (!silent) toast('Buscando artes na nuvem...');
  fetch(manifestUrl, { cache: 'no-store' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (data) {
      var added = mergeManifestObject(data, base);
      safeSet(CLOUD_MANIFEST_CACHE_KEY, JSON.stringify({ baseUrl: base, manifest: data, ts: Date.now() }));
      if (added > 0) {
        applyActiveBackground(false);
        toast(added + ' nova(s) arte(s) sincronizada(s)!');
      } else if (!silent) {
        toast('Artes já estão atualizadas');
      }
    })
    .catch(function () {
      if (!silent) toast('Nuvem ainda não publicada (offline)');
    });
}

var pendingUpdateInfo = null;

function showUpdateBanner(info) {
  pendingUpdateInfo = info || null;
  var ver = (info && info.version) ? info.version : '';
  var notes = (info && info.notes) ? info.notes : 'Uma nova versão do ManaZone está pronta para baixar e atualizar por cima (sem perder seus dados).';
  openSheet(
    '<div class="sheet-title">Nova Atualização · v' + escHtml(ver) + '</div>' +
    '<div class="sheet-sub" style="margin-top:0;margin-bottom:14px;">' + escHtml(notes) + '</div>' +
    '<button class="primary-btn" style="margin-top:0;margin-bottom:10px;height:46px;" onclick="triggerBannerUpdate()">Baixar Atualização</button>' +
    '<button class="secondary-btn" onclick="closeSheet()">Depois</button>'
  );
}

function dismissUpdateBanner() {
  closeSheet();
}

function triggerBannerUpdate() {
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '');
  var dlUrl = pendingUpdateInfo && (isIOS ? (pendingUpdateInfo.ipa_url || pendingUpdateInfo.apkUrl) : (pendingUpdateInfo.apk_url || pendingUpdateInfo.apkUrl));
  if (dlUrl) {
    window.open(dlUrl, '_blank', 'noopener');
    closeSheet();
    return;
  }
  window.location.reload();
}

function checkOtaUpdate(silent) {
  if (typeof fetch !== 'function' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    if (!silent) toast('Sem conexão com a internet');
    return;
  }
  var cfg = getCloudCfg();
  if (!silent) toast('Verificando atualizações...');
  fetch(cfg.url + '/rest/v1/manazone_app_version?id=eq.latest&select=build,version,apk_url,ipa_url,notes', {
    headers: { 'apikey': cfg.anonKey, 'Authorization': 'Bearer ' + cfg.anonKey },
    cache: 'no-store'
  })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (rows) {
      var info = Array.isArray(rows) && rows[0] ? rows[0] : null;
      if (info && typeof info.build === 'number' && info.build > APP_BUILD) {
        showUpdateBanner(info);
      } else if (!silent) {
        toast('ManaZone v' + APP_VERSION + ' já está atualizado');
      }
    })
    .catch(function () {
      if (!silent) toast('Não foi possível checar atualizações agora');
    });
}
