/* Galeria de fotos e bottom sheet */
'use strict';

/* ======================================================================
   GALERIA MULTI-FOTOS + PALETA ADAPTATIVA + SCRIM
   ====================================================================== */
function openGallerySheet() {
  var tId = getActiveThemeId();
  var theme = getActiveTheme();
  var list = themeGalleries[tId] || [];
  var curIdx = state.activeArtByTheme[tId] || 0;

  var gridHtml = '';
  if (!list.length) {
    gridHtml = '<div class="empty-state" style="padding:14px 6px 18px;">Nenhuma foto importada para <b>' + escHtml(theme.label) + '</b> ainda.<br/>Toque abaixo para selecionar várias imagens da sua galeria de uma vez.</div>';
  } else {
    gridHtml = '<div class="gallery-grid">';
    for (var i = 0; i < list.length; i++) {
      var art = list[i];
      gridHtml +=
        '<div class="thumb-card' + (i === curIdx ? ' active' : '') + '" style="background:' + theme.fallback + '" onclick="pickGalleryArt(' + i + ')">' +
        '<img class="thumb-img" loading="lazy" decoding="async" src="' + (art.thumbUrl || art.dataUrl) + '"' +
        (art.thumbUrl ? ' data-full="' + art.dataUrl + '" onerror="this.onerror=null;this.src=this.dataset.full"' : '') + ' alt="" />' +
        '<span class="thumb-dot" style="background:' + art.accent + '"></span>' +
        (art.bundled ? '' : '<button class="thumb-del" onclick="event.stopPropagation(); deleteThemeArt(' + i + ')" aria-label="Excluir">×</button>') +
        '<div class="thumb-label">' + escHtml(art.name) + '</div>' +
        '</div>';
    }
    gridHtml += '</div>';
  }

  openSheet(
    '<div class="sheet-title">Galeria (' + list.length + ')</div>' +
    gridHtml +
    '<div class="fluid-field">' +
    '<label>Escurecimento do fundo (<span id="scrimPctLbl">' + state.scrimPct + '%</span>)</label>' +
    '<input class="fluid-range" type="range" min="10" max="75" value="' + state.scrimPct + '" oninput="updateScrimPct(this.value)" />' +
    '</div>' +
    '<div class="toggle-row">' +
    '<div><div style="font-size:13px;font-weight:600;">Troca automática (25s)</div><div style="font-size:11px;color:var(--muted);">Alterna entre as fotos deste tema</div></div>' +
    '<button class="toggle-btn' + (state.autoRotate ? ' on' : '') + '" id="autoRotBtn" onclick="toggleAutoRotate()"><span class="toggle-knob"></span></button>' +
    '</div>' +
    '<button class="primary-btn" style="margin-top:0;" onclick="triggerMultiUpload()">Selecionar várias fotos (' + escHtml(theme.label) + ')</button>'
  );
}

function pickGalleryArt(idx) {
  var tId = getActiveThemeId();
  state.activeArtByTheme[tId] = idx;
  saveState(); applyActiveBackground(true); openGallerySheet();
}

function deleteThemeArt(idx) {
  var tId = getActiveThemeId();
  var list = themeGalleries[tId] || [];
  if (list[idx] && list[idx].bundled) return;
  list.splice(idx, 1);
  themeGalleries[tId] = list;
  if ((state.activeArtByTheme[tId] || 0) >= list.length) state.activeArtByTheme[tId] = 0;
  saveThemeArtsIDB(tId); saveState(); applyActiveBackground(true); openGallerySheet();
  toast('Foto removida');
}

var scrimSaveTimer = null;

function updateScrimPct(val) {
  state.scrimPct = Math.max(10, Math.min(75, parseInt(val, 10) || 28));
  var lbl = document.getElementById('scrimPctLbl');
  if (lbl) lbl.textContent = state.scrimPct + '%';
  var art = getActiveArtItem();
  applyScrim(art ? art.luma : undefined);
  clearTimeout(scrimSaveTimer);
  scrimSaveTimer = setTimeout(saveState, 300);
}

function toggleAutoRotate() {
  state.autoRotate = !state.autoRotate;
  saveState(); syncAutoRotate();
  var btn = document.getElementById('autoRotBtn');
  if (btn) btn.classList.toggle('on', state.autoRotate);
}

function triggerMultiUpload() {
  var inp = document.getElementById('artFileInput');
  if (inp) { inp.value = ''; inp.click(); }
}

document.getElementById('artFileInput').addEventListener('change', function (e) {
  var files = e.target.files;
  if (!files || !files.length) return;
  var tId = getActiveThemeId();
  var theme = getActiveTheme();
  var pending = files.length, added = 0;

  // Conta também os arquivos inválidos, para as fotos boas serem salvas mesmo assim
  function finishOne() {
    pending--;
    if (pending === 0 && added > 0) {
      state.activeArtByTheme[tId] = themeGalleries[tId].length - 1;
      saveThemeArtsIDB(tId); saveState(); applyActiveBackground(true);
      if (document.getElementById('sheetBackdrop').classList.contains('open')) openGallerySheet();
      toast(added + (added === 1 ? ' foto adicionada!' : ' fotos adicionadas!'));
    }
  }

  for (var i = 0; i < files.length; i++) {
    (function (file) {
      var reader = new FileReader();
      reader.onload = function (ev) {
        var img = new Image();
        img.onload = function () {
          try {
            var maxW = 1080;
            var scale = img.width > maxW ? maxW / img.width : 1;
            var c = document.createElement('canvas');
            c.width = Math.round(img.width * scale);
            c.height = Math.round(img.height * scale);
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            var dataUrl = c.toDataURL('image/jpeg', 0.82);
            var col = extractVibrantColor(img, theme);
            var name = (file.name || 'Arte').replace(/\.[^/.]+$/, '').slice(0, 22);
            themeGalleries[tId].push({
              id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
              name: name, dataUrl: dataUrl, accent: col.accent, rgb: col.rgb, text: col.text
            });
            added++;
          } catch (err) {}
          finishOne();
        };
        img.onerror = finishOne;
        img.src = ev.target.result;
      };
      reader.onerror = finishOne;
      reader.readAsDataURL(file);
    })(files[i]);
  }
});

/* ======================================================================
   BOTTOM SHEET HELPERS
   ====================================================================== */
function openSheet(html) {
  document.getElementById('sheetContent').innerHTML = html;
  document.getElementById('sheetBackdrop').classList.add('open');
}
