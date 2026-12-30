/* Cardio, HIIT, etapas, GPS e batimentos */
'use strict';

/* ======================================================================
   ABA ESTEIRA (KAZE GA & MOB PSYCHO 100)
   ====================================================================== */
var HR_SERVICE = '0000180d-0000-1000-8000-00805f9b34fb';
var HR_CHAR = '00002a37-0000-1000-8000-00805f9b34fb';
var bleState = {
  connected: false,
  connecting: false,
  deviceId: null,
  webDevice: null,
  liveBpm: 0,
  bpmSum: 0,
  bpmCount: 0,
  bpmMax: 0,
  mob100: false,
  sessionKcal: 0,
  lastBpmTs: 0,
  reconnectAttempts: 0,
  manualDisconnect: false
};

function parseHeartRateValue(val) {
  try {
    if (!val) return 0;
    if (typeof val === 'string') {
      var hex = val.replace(/[^0-9a-fA-F]/g, '');
      if (hex.length < 4) return 0;
      var flags = parseInt(hex.slice(0, 2), 16);
      if (flags & 0x01) {
        if (hex.length < 6) return 0;
        return parseInt(hex.slice(2, 4), 16) + (parseInt(hex.slice(4, 6), 16) << 8);
      }
      return parseInt(hex.slice(2, 4), 16);
    }
    var dv = val instanceof DataView ? val : (val.buffer ? new DataView(val.buffer) : null);
    if (!dv || dv.byteLength < 2) return 0;
    var f = dv.getUint8(0);
    return (f & 0x01) && dv.byteLength >= 3 ? dv.getUint16(1, true) : dv.getUint8(1);
  } catch (e) { return 0; }
}

function getHrZone(bpm) {
  var maxHr = Math.max(140, 220 - (state.userAge || 25));
  var ratio = bpm / maxHr;
  if (ratio >= 0.90) return 'Z5';
  if (ratio >= 0.80) return 'Z4';
  if (ratio >= 0.70) return 'Z3';
  if (ratio >= 0.60) return 'Z2';
  return 'Z1';
}

// Cada cardio começa do zero, sem herdar BPM, calorias e distância do anterior
function resetCardioSessionStats() {
  bleState.bpmSum = 0;
  bleState.bpmCount = 0;
  bleState.bpmMax = 0;
  bleState.sessionKcal = 0;
  bleState.lastBpmTs = 0;
  bleState.mob100 = false;
  gpsState.distKm = 0;
}

function onLiveBpm(bpm) {
  if (!bpm || bpm < 35 || bpm > 235) return;
  var now = Date.now();
  if (bleState.lastBpmTs > 0) {
    var dtMin = Math.min(10, Math.max(0.5, (now - bleState.lastBpmTs) / 1000)) / 60;
    var age = (state && state.userAge) ? state.userAge : 25;
    var bw = (state && state.bodyWeightKg) ? state.bodyWeightKg : 75;
    // Fórmula de Keytel (kcal/min pela frequência cardíaca real)
    var kcalMin = Math.max(1.2, ((-55.0969 + (0.6309 * bpm) + (0.1988 * bw) + (0.2017 * age)) / 4.184));
    bleState.sessionKcal += kcalMin * dtMin;
  }
  bleState.lastBpmTs = now;
  bleState.liveBpm = bpm;
  bleState.bpmSum += bpm;
  bleState.bpmCount += 1;
  if (bpm > bleState.bpmMax) bleState.bpmMax = bpm;
  if (state.timers.runRunning && getMobPercent() >= 100) bleState.mob100 = true;
  updateBleUI();
  if (state.runTheme === 'mob' && getMobPercent() >= 100 && !mobAlerted) {
    mobAlerted = true;
    ManaSFX.cardioDone();
    safeVibrate([0, 250, 100, 250]);
    toast('100% — DETERMINAÇÃO!');
  }
  if (activeTab === 'esteira') renderTreadmill();
}

function updateBleUI() {
  var dot = document.getElementById('bleDot');
  var txt = document.getElementById('bleStatusTxt');
  var hPill = document.getElementById('headerBpmPill');
  var hVal = document.getElementById('headerBpmVal');
  if (dot) dot.classList.toggle('live', bleState.connected);
  if (hPill) hPill.classList.toggle('show', bleState.connected && bleState.liveBpm > 0);
  if (hVal && bleState.liveBpm > 0) hVal.textContent = bleState.liveBpm + ' BPM · ' + getHrZone(bleState.liveBpm);
  if (!txt) return;
  if (bleState.connecting) {
    txt.textContent = 'Procurando Huawei Band 10...';
  } else if (bleState.connected) {
    txt.textContent = bleState.liveBpm > 0
      ? (bleState.liveBpm + ' BPM · ' + getHrZone(bleState.liveBpm) + (bleState.sessionKcal >= 1 ? (' · ' + Math.round(bleState.sessionKcal) + ' kcal') : '') + ' · Band 10')
      : 'Band 10 conectada · aguardando BPM';
  } else {
    txt.textContent = 'Conectar Huawei Band 10 (BPM)';
  }
}

function disconnectBle() {
  bleState.manualDisconnect = true;
  bleState.reconnectAttempts = 0;
  clearTimeout(bleReconnectTimer);
  clearTimeout(bleNoDataTimer);
  removeBleListeners();
  var capBle = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe;
  if (capBle && bleState.deviceId) {
    releaseCapBleDevice(capBle, bleState.deviceId);
  }
  if (bleState.webDevice && bleState.webDevice.gatt && bleState.webDevice.gatt.connected) {
    try { bleState.webDevice.gatt.disconnect(); } catch (e) {}
  }
  bleState.connected = false;
  bleState.connecting = false;
  bleState.deviceId = null;
  bleState.webDevice = null;
  bleState.liveBpm = 0;
  bleState.lastBpmTs = 0;
  updateBleUI();
  renderTreadmill();
  toast('Huawei Band 10 desconectada');
}

var bleListeners = [];
var bleReconnectTimer = null;
var bleNoDataTimer = null;

function removeBleListeners() {
  bleListeners.forEach(function (l) {
    try { if (l && typeof l.remove === 'function') l.remove(); } catch (e) {}
  });
  bleListeners = [];
}

// Sem isto o plugin mantém a conexão antiga e as próximas tentativas reutilizam serviços desatualizados
async function releaseCapBleDevice(capBle, deviceId) {
  try { await capBle.disconnect({ deviceId: deviceId }); } catch (e) {}
}

function onCapBleDisconnected(capBle, deviceId) {
  removeBleListeners();
  clearTimeout(bleNoDataTimer);
  bleState.connected = false;
  bleState.liveBpm = 0;
  bleState.lastBpmTs = 0;
  updateBleUI();
  scheduleBleReconnect(capBle, deviceId);
}

function scheduleBleReconnect(capBle, deviceId) {
  clearTimeout(bleReconnectTimer);
  if (bleState.manualDisconnect) return;
  if (bleState.reconnectAttempts >= 3) {
    toast('Pulseira desconectada. Confira a transmissão de FC e conecte de novo.');
    return;
  }
  bleState.reconnectAttempts++;
  toast('Pulseira desconectou — reconectando (' + bleState.reconnectAttempts + '/3)...');
  bleReconnectTimer = setTimeout(function () {
    if (bleState.connected || bleState.connecting || bleState.manualDisconnect) return;
    connectCapBleDevice(capBle, deviceId).catch(function () { scheduleBleReconnect(capBle, deviceId); });
  }, 3000);
}

async function connectCapBleDevice(capBle, deviceId) {
  var hr = { deviceId: deviceId, service: HR_SERVICE, characteristic: HR_CHAR };
  clearTimeout(bleReconnectTimer);
  removeBleListeners();
  await releaseCapBleDevice(capBle, deviceId);
  try {
    await capBle.connect({ deviceId: deviceId, timeout: 15000 });
    bleListeners.push(await capBle.addListener('notification|' + deviceId + '|' + HR_SERVICE + '|' + HR_CHAR, function (res) {
      onLiveBpm(parseHeartRateValue(res && res.value));
    }));
    try {
      await capBle.startNotifications(hr);
    } catch (firstErr) {
      // O Android guarda a lista de serviços de antes da transmissão ser ligada: atualiza e tenta de novo
      await capBle.discoverServices({ deviceId: deviceId, timeout: 10000 });
      await capBle.startNotifications(hr);
    }
    bleListeners.push(await capBle.addListener('disconnected|' + deviceId, function () {
      onCapBleDisconnected(capBle, deviceId);
    }));
  } catch (err) {
    removeBleListeners();
    await releaseCapBleDevice(capBle, deviceId);
    throw err;
  }
  bleState.deviceId = deviceId;
  bleState.connected = true;
  bleState.connecting = false;
  bleState.reconnectAttempts = 0;
  try { localStorage.setItem('manazone_ble_device_id', deviceId); } catch (e) {}
  updateBleUI();
  clearTimeout(bleNoDataTimer);
  bleNoDataTimer = setTimeout(function () {
    if (bleState.connected && !bleState.liveBpm) toast('Conectada, mas sem BPM. Ajuste a pulseira no pulso.');
  }, 12000);
}

var BLE_BROADCAST_STEPS =
  '<ol style="margin:0 0 12px;padding-left:20px;font-size:13px;line-height:1.6;color:#ffffff;">' +
  '<li>Na pulseira: <b>Configurações → Transmissão de dados de FC</b> (HR Data Broadcasts).</li>' +
  '<li>Ative e <b>deixe essa tela aberta</b> na pulseira.</li>' +
  '<li>Toque em Buscar e escolha o item com <b>❤️ BPM</b>.</li>' +
  '</ol>' +
  '<div style="font-size:11px;line-height:1.45;color:var(--muted);margin-bottom:12px;">Estar conectada ao Huawei Saúde não basta: ele não repassa os batimentos a outros apps. Durante a transmissão, a pulseira pode sair do Huawei Saúde; ela volta depois.</div>';

function bleErrorReason(msg) {
  var m = String(msg || '').toLowerCase();
  if (m.indexOf('characteristic not found') !== -1) return 'O aparelho conectou, mas não está transmitindo batimentos.';
  if (m.indexOf('permission') !== -1) return 'Falta permissão: no Android, permita "Dispositivos por perto" para o ManaZone.';
  if (m.indexOf('not available') !== -1 || m.indexOf('not enabled') !== -1) return 'O Bluetooth do celular parece estar desligado.';
  if (m.indexOf('timeout') !== -1) return 'O aparelho não respondeu. Pode estar ocupado com outro app ou sem transmitir.';
  return 'Não foi possível conectar.';
}

function showBleError(kind, err, deviceId) {
  var emsg = (err && err.message) ? err.message : String(err || 'erro desconhecido');
  bleState.connecting = false;
  bleState.connected = false;
  updateBleUI();
  openSheet(
    '<div class="sheet-title">Pulseira não conectou</div>' +
    '<div class="sheet-sub" style="margin-top:0;margin-bottom:10px;">' + escHtml(bleErrorReason(emsg)) + '</div>' +
    BLE_BROADCAST_STEPS +
    '<button class="primary-btn" style="margin-top:0;" onclick="scanNearbyBleByRssi()">Buscar</button>' +
    '<div style="font-size:10px;color:var(--muted);margin-top:10px;">Detalhe: ' + escHtml(emsg) + '</div>'
  );
  logAppError(kind, emsg, deviceId || '');
}

// Lê o nome direto do anúncio BLE (tipos 0x08/0x09), pois o Android nem sempre o informa
function nameFromAdvertisement(rawHex) {
  try {
    var hex = String(rawHex || '').replace(/[^0-9a-fA-F]/g, '');
    for (var i = 0; i + 4 <= hex.length;) {
      var len = parseInt(hex.substr(i, 2), 16);
      if (!len) break;
      var type = parseInt(hex.substr(i + 2, 2), 16);
      if (type === 8 || type === 9) {
        return decodeURIComponent(hex.substr(i + 4, (len - 1) * 2).replace(/(..)/g, '%$1'));
      }
      i += (len + 1) * 2;
    }
  } catch (e) {}
  return '';
}

async function pickBondedBleDevice(deviceId, devName) {
  var capBle = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe;
  if (!capBle || !deviceId) return;
  closeSheet();
  bleState.manualDisconnect = false;
  bleState.connecting = true;
  updateBleUI();
  toast('Conectando a ' + (devName || deviceId) + '...');
  try {
    await capBle.initialize({ androidNeverForLocation: true });
    await connectCapBleDevice(capBle, deviceId);
    toast((devName || 'Huawei Band 10') + ' conectada! BPM ao vivo.');
  } catch (err) {
    showBleError('BLE', err, deviceId);
  }
}
window.pickBondedBleDevice = pickBondedBleDevice;

async function stopBleScan(capBle, listener) {
  try { await capBle.stopLEScan(); } catch (e) {}
  try { if (listener && typeof listener.remove === 'function') await listener.remove(); } catch (e) {}
}

async function scanNearbyBleByRssi() {
  var capBle = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe;
  if (!capBle) { toast('Disponível apenas no APK Android'); return; }
  if (bleState.connecting) return;
  bleState.manualDisconnect = false;
  bleState.connecting = true;
  updateBleUI();
  openSheet(
    '<div class="sheet-title">Escaneando por Proximidade...</div>' +
    '<div class="sheet-sub" style="margin-top:0;">Encoste a <b>Huawei Band 10</b> (com a tela de Transmissão de FC aberta) no celular. Aguarde 8 segundos...</div>'
  );
  var listener = null;
  try {
    await capBle.initialize({ androidNeverForLocation: true });
    var found = {};
    listener = await capBle.addListener('onScanResult', function (res) {
      if (!res || !res.device || !res.device.deviceId) return;
      var id = res.device.deviceId;
      var rssi = typeof res.rssi === 'number' ? res.rssi : -100;
      var uuids = Array.isArray(res.uuids) ? res.uuids.join(',').toLowerCase() : '';
      var hasHr = uuids.indexOf('180d') !== -1;
      var prev = found[id] || { name: '', rssi: -127, hasHr: false };
      found[id] = {
        deviceId: id,
        name: prev.name || res.device.name || nameFromAdvertisement(res.rawAdvertisement),
        rssi: Math.max(prev.rssi, rssi),
        hasHr: hasHr || prev.hasHr
      };
    });
    // scanMode 2 = busca de baixa latência; duplicados trazem o nome e o serviço de FC que chegam depois
    await capBle.requestLEScan({ allowDuplicates: true, scanMode: 2 });
    await new Promise(function (resolve) { setTimeout(resolve, 8000); });
    await stopBleScan(capBle, listener);
    bleState.connecting = false;
    updateBleUI();

    var list = Object.keys(found).map(function (k) { return found[k]; });
    list.sort(function (a, b) {
      if (a.hasHr !== b.hasHr) return a.hasHr ? -1 : 1;
      return b.rssi - a.rssi;
    });
    if (!list.length) {
      openSheet(
        '<div class="sheet-title">Nenhum dispositivo BLE achado</div>' +
        '<div class="sheet-sub" style="margin-top:0;margin-bottom:12px;">Verifique se o Bluetooth e a Localização (GPS) do celular estão ligados e tente novamente.</div>' +
        '<button class="primary-btn" style="margin-top:0;" onclick="scanNearbyBleByRssi()">Tentar novamente</button>'
      );
      return;
    }
    var rows = list.slice(0, 15).map(function (d) {
      var prox = d.rssi >= -55 ? '🟢 Colado' : (d.rssi >= -72 ? '🟡 Perto' : '⚪ Longe');
      var nm = d.name || 'Dispositivo BLE';
      var hrTag = d.hasHr ? ' <span style="color:#f43f5e;font-weight:800;">❤️ BPM</span>' : '';
      var safeId = String(d.deviceId).replace(/'/g, '');
      var safeNm = String(nm).replace(/'/g, '');
      return '<button class="lib-item" onclick="pickBondedBleDevice(\'' + safeId + '\',\'' + safeNm + '\')">' +
        '<div><div class="lib-item-name">' + escHtml(nm) + hrTag + '</div>' +
        '<div class="lib-item-meta">' + prox + ' (' + d.rssi + ' dBm) · ' + escHtml(d.deviceId) + '</div></div>' +
        '<span style="font-size:11px;color:var(--accent);font-weight:700;">Conectar</span>' +
        '</button>';
    }).join('');
    openSheet(
      '<div class="sheet-title">Mais Próximos do Celular</div>' +
      (list[0].hasHr
        ? '<div class="sheet-sub" style="margin-top:0;margin-bottom:10px;">Toque no item com <b>❤️ BPM</b>: é ele que está transmitindo batimentos.</div>'
        : '<div class="sheet-sub" style="margin-top:0;margin-bottom:10px;">Nenhum aparelho está transmitindo batimentos agora.</div>' + BLE_BROADCAST_STEPS) +
      '<div style="max-height:46vh;overflow-y:auto;margin-bottom:12px;">' + rows + '</div>' +
      '<button class="secondary-btn" onclick="scanNearbyBleByRssi()">Buscar novamente (8s)</button>'
    );
  } catch (err) {
    await stopBleScan(capBle, listener);
    showBleError('BLE_SCAN', err, '');
  }
}
window.scanNearbyBleByRssi = scanNearbyBleByRssi;

async function scanNewBleDevice() {
  var capBle = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe;
  if (!capBle) return;
  closeSheet();
  bleState.manualDisconnect = false;
  bleState.connecting = true;
  updateBleUI();
  try {
    var dev = await capBle.requestDevice({ optionalServices: [HR_SERVICE] });
    if (!dev || !dev.deviceId) throw new Error('cancelado');
    await connectCapBleDevice(capBle, dev.deviceId);
    toast((dev.name || 'Huawei Band 10') + ' conectada! BPM ao vivo.');
  } catch (err) {
    showBleError('BLE', err, '');
  }
}
window.scanNewBleDevice = scanNewBleDevice;

async function toggleBleHeartRate() {
  if (bleState.connected) { disconnectBle(); return; }
  if (bleState.connecting) return;
  bleState.manualDisconnect = false;
  bleState.connecting = true;
  updateBleUI();

  var capBle = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe;
  if (capBle) {
    try {
      await capBle.initialize({ androidNeverForLocation: true });
      // 1. Tenta reconectar ao último dispositivo salvo
      var savedId = '';
      try { savedId = localStorage.getItem('manazone_ble_device_id') || ''; } catch (e) {}
      if (savedId) {
        try {
          await connectCapBleDevice(capBle, savedId);
          toast('Huawei Band 10 reconectada! BPM ao vivo.');
          return;
        } catch (reErr) {}
      }
      // 2. Lista dispositivos JÁ pareados no Android (com nome real, mesmo conectados no Gadgetbridge)
      if (typeof capBle.getBondedDevices === 'function') {
        try {
          var bonded = await capBle.getBondedDevices();
          var blist = (bonded && Array.isArray(bonded.devices)) ? bonded.devices : [];
          if (blist.length > 0) {
            blist.sort(function (a, b) {
              var aW = /(huawei|band|watch|amazfit|garmin|polar|mi\s)/i.test(String(a.name || '')) ? 0 : 1;
              var bW = /(huawei|band|watch|amazfit|garmin|polar|mi\s)/i.test(String(b.name || '')) ? 0 : 1;
              return aW - bW;
            });
            bleState.connecting = false;
            updateBleUI();
            var rows = blist.map(function (d) {
              var nm = d.name || 'Dispositivo Bluetooth';
              var safeId = String(d.deviceId || '').replace(/'/g, '');
              var safeNm = String(nm).replace(/'/g, '');
              return '<button class="lib-item" onclick="pickBondedBleDevice(\'' + safeId + '\',\'' + safeNm + '\')">' +
                '<div><div class="lib-item-name">' + escHtml(nm) + '</div><div class="lib-item-meta">' + escHtml(d.deviceId) + '</div></div>' +
                '<span style="font-size:11px;color:var(--accent);font-weight:700;">Conectar</span>' +
                '</button>';
            }).join('');
            openSheet(
              '<div class="sheet-title">Escolher Pulseira Pareada</div>' +
              '<div class="sheet-sub" style="margin-top:0;margin-bottom:10px;">Toque na sua <b>Huawei Band 10</b> já pareada no celular (lembre de ativar Transmissão de FC na pulseira).</div>' +
              '<div style="max-height:42vh;overflow-y:auto;margin-bottom:12px;">' + rows + '</div>' +
              '<button class="secondary-btn" onclick="scanNewBleDevice()">Escanear novos dispositivos BLE</button>'
            );
            return;
          }
        } catch (bErr) {}
      }
      // 3. Fallback: scanner BLE livre
      var dev = await capBle.requestDevice({ optionalServices: [HR_SERVICE] });
      if (!dev || !dev.deviceId) throw new Error('cancelado');
      await connectCapBleDevice(capBle, dev.deviceId);
      toast('Huawei Band 10 conectada! BPM ao vivo.');
      return;
    } catch (err) {
      showBleError('BLE', err, '');
      return;
    }
  }

  if (navigator.bluetooth && navigator.bluetooth.requestDevice) {
    try {
      var wd = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
      bleState.webDevice = wd;
      wd.addEventListener('gattserverdisconnected', function () {
        bleState.connected = false; bleState.liveBpm = 0; updateBleUI(); renderTreadmill();
      });
      var server = await wd.gatt.connect();
      var svc = await server.getPrimaryService('heart_rate');
      var ch = await svc.getCharacteristic('heart_rate_measurement');
      await ch.startNotifications();
      ch.addEventListener('characteristicvaluechanged', function (ev) {
        onLiveBpm(parseHeartRateValue(ev.target.value));
      });
      bleState.connected = true;
      bleState.connecting = false;
      updateBleUI();
      toast('Pulseira conectada! BPM ao vivo.');
    } catch (err2) {
      bleState.connecting = false;
      updateBleUI();
      toast('Conexão BLE cancelada ou indisponível.');
    }
  } else {
    bleState.connecting = false;
    updateBleUI();
    toast('Use o app Android (APK) ou Chrome para conectar via BLE.');
  }
}

function resetSavedBleAndPick() {
  try { localStorage.removeItem('manazone_ble_device_id'); } catch (e) {}
  if (bleState.connected) disconnectBle();
  toggleBleHeartRate();
}
window.resetSavedBleAndPick = resetSavedBleAndPick;

function connectBleByMac() {
  var inp = document.getElementById('cfgBleMac');
  var mac = inp ? inp.value.trim().toUpperCase() : '';
  if (!mac || mac.length < 11) {
    toast('Informe o endereço MAC da Band 10 (ex.: AA:BB:CC:DD:EE:FF)');
    return;
  }
  pickBondedBleDevice(mac, 'Huawei Band 10');
}
window.connectBleByMac = connectBleByMac;

function openHrConfigSheet() {
  var statusTxt = bleState.connected
    ? (bleState.liveBpm > 0 ? ('Conectada · ' + bleState.liveBpm + ' BPM · ' + getHrZone(bleState.liveBpm)) : 'Conectada · aguardando BPM')
    : 'Desconectada';
  var savedMac = '';
  try { savedMac = localStorage.getItem('manazone_ble_device_id') || ''; } catch (e) {}
  openSheet(
    '<div class="sheet-title">Pulseira &amp; Frequência Cardíaca</div>' +
    '<div class="sheet-sub" style="margin-top:0;margin-bottom:10px;">Status: <b style="color:' + (bleState.connected ? 'var(--ok)' : 'var(--muted)') + ';">' + statusTxt + '</b></div>' +
    '<div class="sheet-actions-row" style="margin-top:0;margin-bottom:12px;">' +
    '<button class="primary-btn" style="margin-top:0;height:44px;" onclick="' + (bleState.connected ? 'disconnectBle()' : 'scanNearbyBleByRssi()') + '">' + (bleState.connected ? 'Desconectar Pulseira' : '📡 Scan por Proximidade (5s)') + '</button>' +
    '<button class="secondary-btn" style="flex:0 0 auto;padding:0 14px;" onclick="toggleBleHeartRate()">Pareados</button>' +
    '</div>' +
    '<div class="fluid-field" style="margin-bottom:14px;"><label>Conectar direto pelo MAC (Gadgetbridge / Band 10)</label>' +
    '<div style="display:flex;gap:8px;align-items:center;">' +
    '<input class="fluid-input num" id="cfgBleMac" type="text" value="' + escHtml(savedMac) + '" placeholder="AA:BB:CC:DD:EE:FF" style="text-transform:uppercase;" />' +
    '<button class="secondary-btn" style="width:auto;padding:0 14px;height:38px;font-size:11px;flex-shrink:0;" onclick="connectBleByMac()">Conectar MAC</button>' +
    '</div></div>' +
    '<div style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:var(--muted);margin-bottom:8px;">Calibração 0–100% (BPM)</div>' +
    '<div class="fluid-grid-2">' +
    '<div class="fluid-field"><label>Sua idade</label><input class="fluid-input num" id="cfgAge" type="number" min="14" max="90" value="' + (state.userAge || 25) + '" /></div>' +
    '<div class="fluid-field"><label>FC Repouso (bpm)</label><input class="fluid-input num" id="cfgRestHr" type="number" min="40" max="100" value="' + (state.restHr || 60) + '" /></div>' +
    '</div>' +
    '<button class="secondary-btn" style="margin-top:4px;" onclick="saveHrConfig()">Salvar calibração</button>'
  );
}

function saveHrConfig() {
  var age = parseInt((document.getElementById('cfgAge') || {}).value, 10);
  var rhr = parseInt((document.getElementById('cfgRestHr') || {}).value, 10);
  if (age >= 14 && age <= 90) state.userAge = age;
  if (rhr >= 40 && rhr <= 100) state.restHr = rhr;
  saveState(); renderTreadmill(); closeSheet(); toast('Calibração salva');
}

function getMobPercent() {
  if (bleState.connected && bleState.liveBpm > 0) {
    var rest = state.restHr || 60;
    var maxHr = Math.max(145, 220 - (state.userAge || 25));
    var peakTarget = rest + (maxHr - rest) * 0.86;
    return Math.max(0, Math.min(100, Math.round(((bleState.liveBpm - rest) / Math.max(20, peakTarget - rest)) * 100)));
  }
  var targetSec = state.runConfig.mode === 'meta' ? (state.runConfig.targetMin * 60) : 900;
  return Math.min(100, Math.round((getRunElapsed() / Math.max(60, targetSec)) * 100));
}

function fmtPaceSec(sec) {
  sec = Math.max(150, Math.round(sec));
  return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
}

function paceToKmh(secPerKm) {
  return (3600 / Math.max(150, secPerKm)).toFixed(1);
}

function getRunSpecCfg() {
  if (!state.runSpec || typeof state.runSpec !== 'object') {
    state.runSpec = { goal: '5km', targetPaceSec: 330, liveSpeedKmh: 8.5, liveIncline: 1 };
  }
  return state.runSpec;
}

function setRunGoal(g) {
  getRunSpecCfg().goal = g;
  saveState();
  renderRunSpecPanel();
}

function adjTargetPace(deltaSec) {
  var rs = getRunSpecCfg();
  rs.targetPaceSec = Math.max(180, Math.min(600, (rs.targetPaceSec || 330) + deltaSec));
  saveState();
  renderRunSpecPanel();
}

var activeRunTargetLabel = '';

function getRunBlocks() {
  var rs = getRunSpecCfg();
  if (!Array.isArray(rs.blocks) || !rs.blocks.length) {
    rs.blocks = [
      { min: 5, speed: 6.0 },
      { min: 5, speed: 9.5 },
      { min: 3, speed: 5.5 }
    ];
  }
  return rs.blocks;
}

var lastBlockIdx = -1;

function calcBlocksDistanceKm(elapsedSec) {
  var blocks = getRunBlocks();
  if (!blocks || !blocks.length) return 0;
  var useElapsed = (typeof elapsedSec === 'number' && elapsedSec > 0);
  var rem = useElapsed ? elapsedSec : Infinity;
  var km = 0;
  for (var i = 0; i < blocks.length; i++) {
    var bSec = Math.max(10, Math.round((Number(blocks[i].min) || 0) * 60));
    var spd = Number(blocks[i].speed) || 0;
    if (spd <= 0) continue;
    var paceSec = 3600 / spd; // segundos por km
    var doneSec = useElapsed ? Math.min(bSec, Math.max(0, rem)) : bSec;
    km += doneSec / paceSec;
    if (useElapsed) {
      rem -= doneSec;
      if (rem <= 0) break;
    }
  }
  return km;
}

function buildBlocksPaceLadderBar(avgPaceSec) {
  if (!avgPaceSec || !isFinite(avgPaceSec)) return '';
  var prog = getPaceProgression(avgPaceSec, 0);
  var stepsHtml = PACE_LADDER.map(function (t) {
    var active = (avgPaceSec <= t.sec);
    var isCur = (prog.curTier && prog.curTier.name === t.name);
    return '<div style="flex:1;text-align:center;">' +
      '<div style="height:5px;border-radius:999px;margin-bottom:4px;background:' + (active ? 'var(--accent)' : 'rgba(255,255,255,0.12)') + ';box-shadow:' + (isCur ? '0 0 8px var(--accent)' : 'none') + ';"></div>' +
      '<div style="font-size:9px;font-weight:' + (isCur ? '800' : '600') + ';color:' + (isCur ? '#ffffff' : (active ? 'var(--accent)' : 'var(--muted)')) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + t.name + '</div>' +
      '</div>';
  }).join('');
  return '<div style="padding:10px 12px;margin-bottom:12px;border-radius:12px;background:rgba(255,255,255,0.045);border:1px solid var(--hairline);">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:11px;">' +
    '<span style="color:var(--muted);">Nível do Treino (Pace médio)</span>' +
    '<b style="color:var(--accent);">' + escHtml(prog.curTier.name) + ' · ' + fmtPaceSec(avgPaceSec) + '/km</b>' +
    '</div>' +
    '<div style="display:flex;gap:4px;align-items:flex-start;">' + stepsHtml + '</div>' +
    '</div>';
}

function openRunBlocksSheet() {
  var blocks = getRunBlocks();
  var totalMin = blocks.reduce(function (a, b) { return a + (Number(b.min) || 0); }, 0);
  var totalKm = calcBlocksDistanceKm(0);
  var avgPaceSec = (totalKm > 0.01 && totalMin > 0) ? Math.round((totalMin * 60) / totalKm) : 0;
  var avgPaceStr = avgPaceSec > 0 ? fmtPaceSec(avgPaceSec) : '—';
  var ladderBarHtml = buildBlocksPaceLadderBar(avgPaceSec);
  var listHtml = blocks.map(function (b, i) {
    var spd = Number(b.speed) || 0;
    var bKm = ((Number(b.min) || 0) / 60) * spd;
    var bPace = spd > 0 ? fmtPaceSec(Math.round(3600 / spd)) : '—';
    return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;margin-bottom:6px;border-radius:12px;background:rgba(255,255,255,0.05);border:1px solid var(--hairline);">' +
      '<div><div style="font-size:13px;font-weight:700;color:#ffffff;"><span style="color:var(--accent);">#' + (i + 1) + '</span> · ' + b.min + ' min a <span class="num">' + spd.toFixed(1) + ' km/h</span></div>' +
      '<div style="font-size:11px;color:var(--muted);">Pace <b style="color:#ffffff;">' + bPace + '</b> · Distância <b style="color:var(--accent);">' + bKm.toFixed(2) + ' km</b></div></div>' +
      '<button class="text-action-btn" style="color:var(--danger);font-weight:700;" onclick="removeRunBlock(' + i + ')">×</button>' +
      '</div>';
  }).join('');

  openSheet(
    '<div class="sheet-title">Treino por Etapas</div>' +
    '<div class="sheet-sub" style="margin-top:0;margin-bottom:8px;">' + blocks.length + ' etapa(s) · <b style="color:#ffffff;">' + totalMin + ' min</b> · <b style="color:var(--accent);">' + totalKm.toFixed(2) + ' km</b> · Pace médio <b style="color:#ffffff;">' + avgPaceStr + '</b></div>' +
    ladderBarHtml +
    '<div style="max-height:28vh;overflow-y:auto;margin-bottom:12px;">' + listHtml + '</div>' +
    '<div class="fluid-grid-2">' +
    '<div class="fluid-field"><label>Tempo (min)</label><input class="fluid-input num" id="newBlockMin" type="number" step="0.5" value="3" /></div>' +
    '<div class="fluid-field"><label>Velocidade (km/h)</label><input class="fluid-input num" id="newBlockSpd" type="number" step="0.5" value="9.0" /></div>' +
    '</div>' +
    '<div class="sheet-actions-row" style="margin-top:0;margin-bottom:10px;">' +
    '<button class="secondary-btn" onclick="addRunBlock()">+ Etapa</button>' +
    '<button class="secondary-btn" id="blocksMicBtn" style="flex:0 0 46px;padding:0;font-size:16px;" onclick="voiceRunBlocks()" title="Falar etapas por voz">🎙️</button>' +
    '<button class="primary-btn" style="margin-top:0;height:44px;" onclick="startRunBlocks()">Iniciar Etapas</button>' +
    '</div>'
  );
}

function addRunBlock() {
  var mins = parseFloat((document.getElementById('newBlockMin') || {}).value) || 0;
  var spd = parseFloat((document.getElementById('newBlockSpd') || {}).value) || 0;
  if (mins <= 0 || spd <= 0) { toast('Informe tempo e velocidade válidos'); return; }
  getRunBlocks().push({ min: mins, speed: Number(spd.toFixed(1)) });
  saveState();
  openRunBlocksSheet();
}

function removeRunBlock(idx) {
  var blocks = getRunBlocks();
  if (blocks.length <= 1) { toast('Mantenha pelo menos 1 etapa'); return; }
  blocks.splice(idx, 1);
  saveState();
  openRunBlocksSheet();
}

function startRunBlocks() {
  var blocks = getRunBlocks();
  if (!blocks.length) return;
  if (!state.runConfig) state.runConfig = { mode: 'blocks', targetMin: 15, hiitRunSec: 60, hiitWalkSec: 60 };
  state.runConfig.mode = 'blocks';
  lastBlockIdx = 0;
  activeRunTargetLabel = 'Etapa 1/' + blocks.length + ' · Coloque ' + Number(blocks[0].speed).toFixed(1) + ' km/h';
  resetCardioSessionStats();
  state.timers.runAccumSec = 0;
  state.timers.runStartedAt = Date.now();
  state.timers.runRunning = true;
  saveState();
  closeSheet();
  ensureRunInterval();
  syncWakeLock();
  renderTreadmill();
}

function applyRunPreset(preset) {
  var rs = getRunSpecCfg();
  var tempoSec = rs.targetPaceSec || 330;
  var baseSec = tempoSec + 45;
  var hiitSec = Math.max(180, tempoSec - 30);
  var isStreet = (getCardioType() === 'corrida-rua');
  if (!state.runConfig) state.runConfig = { mode: 'livre', targetMin: 15, hiitRunSec: 60, hiitWalkSec: 60 };
  if (preset === 'base') {
    state.runConfig.mode = 'meta';
    state.runConfig.targetMin = 20;
    activeRunTargetLabel = 'Corrida Leve · Alvo: ' + (isStreet ? (fmtPaceSec(baseSec) + '/km') : (paceToKmh(baseSec) + ' km/h na esteira'));
  } else if (preset === 'ritmo') {
    state.runConfig.mode = 'meta';
    state.runConfig.targetMin = 15;
    activeRunTargetLabel = 'Corrida Forte · Alvo: ' + (isStreet ? (fmtPaceSec(tempoSec) + '/km') : (paceToKmh(tempoSec) + ' km/h na esteira'));
  } else if (preset === 'hiit') {
    state.runConfig.mode = 'hiit';
    state.runConfig.hiitRunSec = 60;
    state.runConfig.hiitWalkSec = 60;
    activeRunTargetLabel = 'Tiros HIIT · Forte: ' + (isStreet ? (fmtPaceSec(hiitSec) + '/km') : (paceToKmh(hiitSec) + ' km/h'));
  } else {
    state.runConfig.mode = 'livre';
    activeRunTargetLabel = isStreet ? 'Corrida Livre na Rua' : 'Corrida Livre na Esteira';
  }
  resetCardioSessionStats();
  state.timers.runAccumSec = 0;
  state.timers.runStartedAt = Date.now();
  state.timers.runRunning = true;
  saveState();
  ensureRunInterval();
  syncWakeLock();
  renderTreadmill();
}

var gpsState = { watching: false, watchId: null, distKm: 0, lastLat: null, lastLon: null };

function haversineKm(lat1, lon1, lat2, lon2) {
  var R = 6371;
  var dLat = (lat2 - lat1) * Math.PI / 180;
  var dLon = (lon2 - lon1) * Math.PI / 180;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function stopStreetGps() {
  try { if (gpsState.watchId !== null) navigator.geolocation.clearWatch(gpsState.watchId); } catch (e) {}
  gpsState.watching = false;
  gpsState.watchId = null;
}

function onGpsPosition(pos) {
  if (pos.coords.accuracy >= 60) return;
  var lat = pos.coords.latitude, lon = pos.coords.longitude;
  var paused = !state.timers.runRunning && getRunElapsed() > 0;
  if (gpsState.lastLat !== null && !paused) {
    var seg = haversineKm(gpsState.lastLat, gpsState.lastLon, lat, lon);
    // Espera acumular 5 m antes de mover a referência; senão os passos curtos nunca somam
    if (seg <= 0.005) return;
    if (seg < 0.5) gpsState.distKm += seg;
  }
  gpsState.lastLat = lat; gpsState.lastLon = lon;
  renderRunSpecPanel();
}

function toggleStreetGps() {
  if (gpsState.watching) {
    stopStreetGps();
    renderRunSpecPanel();
    toast('GPS pausado');
    return;
  }
  if (!navigator.geolocation) { toast('GPS indisponível neste aparelho'); return; }
  gpsState.watching = true;
  gpsState.lastLat = null; gpsState.lastLon = null;
  renderRunSpecPanel();
  toast('GPS ativado para corrida na rua');
  gpsState.watchId = navigator.geolocation.watchPosition(onGpsPosition, function (err) {
    if (err && err.code !== 1) return; // sinal fraco: continua tentando
    stopStreetGps();
    renderRunSpecPanel();
    toast('Permissão de GPS negada');
  }, { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 });
}

function getRunPrStats() {
  var runs = state.history.filter(function (h) {
    return h.type === 'esteira' && (!h.cardioType || h.cardioType === 'esteira' || h.cardioType === 'corrida-rua');
  });
  var maxKm = 0, bestPaceSec = 0, maxMin = 0;
  runs.forEach(function (r) {
    var km = Number(r.km) || 0;
    var mins = parseFloat(String(r.duration || '0')) || 0;
    if (km > maxKm) maxKm = km;
    if (mins > maxMin) maxMin = mins;
    if (km >= 1 && mins > 0) {
      var pSec = (mins * 60) / km;
      if (!bestPaceSec || pSec < bestPaceSec) bestPaceSec = pSec;
    }
  });
  return { maxKm: maxKm, bestPaceSec: bestPaceSec, maxMin: maxMin };
}

var PACE_LADDER = [
  { sec: 480, name: 'Iniciante' },
  { sec: 420, name: 'Base' },
  { sec: 390, name: 'Constante' },
  { sec: 360, name: 'Sub-6' },
  { sec: 330, name: 'Forte' },
  { sec: 300, name: 'Sub-5' },
  { sec: 270, name: 'Elite' },
  { sec: 240, name: 'Hakone' }
];

function getPaceProgression(bestPaceSec, targetPaceSec) {
  var cur = bestPaceSec || (targetPaceSec + 30);
  var curTier = PACE_LADDER[0];
  var nextTier = PACE_LADDER[PACE_LADDER.length - 1];
  for (var i = 0; i < PACE_LADDER.length; i++) {
    if (cur <= PACE_LADDER[i].sec) {
      curTier = PACE_LADDER[i];
      nextTier = PACE_LADDER[Math.min(PACE_LADDER.length - 1, i + 1)];
    } else {
      nextTier = PACE_LADDER[i];
      break;
    }
  }
  var goalSec = targetPaceSec && targetPaceSec < cur ? targetPaceSec : nextTier.sec;
  var span = Math.max(15, curTier.sec - goalSec);
  var pct = cur <= goalSec ? 100 : Math.max(6, Math.min(99, Math.round(((curTier.sec - cur) / span) * 100)));
  var diffSec = Math.max(0, Math.round(cur - goalSec));
  return { cur: cur, curTier: curTier, nextTier: nextTier, goalSec: goalSec, pct: pct, diffSec: diffSec };
}

function renderRunSpecPanel() {
  var el = document.getElementById('runSpecPanel');
  var dialSurf = document.getElementById('runDialSurface');
  var targetBanner = document.getElementById('runLiveTargetBanner');
  if (!el) return;
  var cType = getCardioType();
  var isDistCardio = (cType === 'esteira' || cType === 'corrida-rua' || cType === 'bike' || cType === 'eliptico');
  var elapsed = getRunElapsed();
  var inActiveRun = !!(state.timers.runRunning || elapsed > 0);

  if (!isDistCardio) {
    el.style.display = 'none';
    if (dialSurf) dialSurf.style.display = 'block';
    if (targetBanner) targetBanner.style.display = 'none';
    return;
  }

  // Modo Mãos-Livres (em atividade): esconde a tela de configuração e deixa só o relógio gigante + alvo
  if (inActiveRun) {
    el.style.display = 'none';
    if (dialSurf) dialSurf.style.display = 'block';
    if (targetBanner) {
      targetBanner.style.display = activeRunTargetLabel ? 'block' : 'none';
      setText(targetBanner, activeRunTargetLabel);
    }
    return;
  }

  // Modo Pré-Cardio: esconde o relógio e mostra apenas a escolha limpa de 1 toque
  if (dialSurf) dialSurf.style.display = 'none';
  el.style.display = 'block';
  var rs = getRunSpecCfg();
  var prs = getRunPrStats();
  var isStreet = (cType === 'corrida-rua');
  var isBikeOrElip = (cType === 'bike' || cType === 'eliptico');
  var cProf = CARDIO_PROFILES[cType];

  var prog = getPaceProgression(prs.bestPaceSec, rs.targetPaceSec || 330);
  var tempoSec = rs.targetPaceSec || prog.goalSec;
  var baseSec = tempoSec + 45;
  var hiitSec = Math.max(180, tempoSec - 30);
  var nextStepPace = Math.max(tempoSec, prog.cur - 10);

  var progTitle = prs.bestPaceSec
    ? (fmtPaceSec(prs.bestPaceSec) + ' → ' + fmtPaceSec(prog.goalSec) + ' /km')
    : ('Meta: ' + fmtPaceSec(tempoSec) + ' por km');
  var nextTip = prog.diffSec > 0
    ? ('Faltam ' + prog.diffSec + 's por km para subir para ' + prog.nextTier.name + '. Quanto menor o tempo por km, mais rápido você está.')
    : ('Você atingiu o nível ' + prog.curTier.name + '! Diminua o tempo por km abaixo para avançar.');

  var liveHtml = '';
  if (isStreet) {
    var liveDist = gpsState.distKm;
    var livePaceTxt = (liveDist >= 0.05 && elapsed > 10) ? (fmtPaceSec(elapsed / liveDist) + '/km') : '--';
    liveHtml =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 0;border-top:1px solid var(--hairline);">' +
      '<div><div style="font-size:11px;color:var(--muted);">GPS (guarde no bolso)</div><div class="num" style="font-size:15px;font-weight:700;color:#ffffff;">' + liveDist.toFixed(2) + ' km · ' + livePaceTxt + '</div></div>' +
      '<button class="cap-btn" style="' + (gpsState.watching ? 'background:var(--accent);color:var(--accent-text);border-color:var(--accent);' : '') + '" onclick="toggleStreetGps()">' + (gpsState.watching ? 'GPS Ligado' : 'Ligar GPS') + '</button>' +
      '</div>';
  }

  var speedUnit = isStreet ? '/km' : ' km/h';
  var valBase = isStreet ? fmtPaceSec(baseSec) : paceToKmh(baseSec);
  var valRitmo = isStreet ? fmtPaceSec(tempoSec) : paceToKmh(tempoSec);
  var valHiit = isStreet ? fmtPaceSec(hiitSec) : paceToKmh(hiitSec);

  setHtml(el,
    '<div class="fluid-surface" style="padding:14px;">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">' +
    '<span style="font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--accent);">Nível: ' + escHtml(prog.curTier.name) + '</span>' +
    '<span class="num" style="font-size:12px;font-weight:700;color:#ffffff;">' + progTitle + '</span>' +
    '</div>' +
    '<div class="rank-bar-track" style="margin-bottom:6px;"><div class="rank-bar-fill" style="width:' + prog.pct + '%"></div></div>' +
    '<div style="font-size:11px;color:var(--muted);line-height:1.4;margin-bottom:12px;">' + escHtml(nextTip) + '</div>' +

    '<div style="padding:10px 0;border-top:1px solid var(--hairline);">' +
    '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">' +
    '<div><div style="font-size:11px;font-weight:700;text-transform:uppercase;color:var(--accent);">Treino de hoje</div><div style="font-size:11px;color:var(--muted);">Toque em 1 opção antes de iniciar</div></div>' +
    '<div style="display:flex;align-items:center;gap:5px;"><button class="rep-btn" style="width:24px;height:24px;font-size:12px;" onclick="adjTargetPace(-10)">−</button><span class="num" style="font-size:11px;font-weight:700;">' + fmtPaceSec(tempoSec) + '/km</span><button class="rep-btn" style="width:24px;height:24px;font-size:12px;" onclick="adjTargetPace(10)">+</button></div>' +
    '</div>' +
    '<div style="display:flex;flex-direction:column;gap:7px;">' +
    '<button onclick="applyRunPreset(\'base\')" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;text-align:left;background:rgba(255,255,255,0.05);border:1px solid var(--hairline);">' +
    '<div><div style="font-size:13px;font-weight:700;color:#ffffff;">Corrida Leve (20 min)</div><div style="font-size:11px;color:var(--muted);">Ritmo confortável para ganhar fôlego</div></div>' +
    '<span class="num" style="font-size:13px;font-weight:700;color:#ffffff;">' + valBase + speedUnit + '</span></button>' +
    '<button onclick="applyRunPreset(\'ritmo\')" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;text-align:left;background:rgba(var(--accent-rgb),0.14);border:1px solid rgba(var(--accent-rgb),0.45);">' +
    '<div><div style="font-size:13px;font-weight:700;color:#ffffff;">Corrida Forte (15 min)</div><div style="font-size:11px;color:var(--muted);">Ritmo firme para baixar seu tempo por km</div></div>' +
    '<span class="num" style="font-size:13px;font-weight:700;color:var(--accent);">' + valRitmo + speedUnit + '</span></button>' +
    '<button onclick="applyRunPreset(\'hiit\')" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;text-align:left;background:rgba(255,255,255,0.05);border:1px solid var(--hairline);">' +
    '<div><div style="font-size:13px;font-weight:700;color:#ffffff;">Tiros Alternados (1m / 1m)</div><div style="font-size:11px;color:var(--muted);">1 min forte + 1 min andando (avisa por bip)</div></div>' +
    '<span class="num" style="font-size:13px;font-weight:700;color:#ffffff;">' + valHiit + speedUnit + '</span></button>' +
    '<button onclick="openRunBlocksSheet()" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:10px 12px;border-radius:12px;text-align:left;background:rgba(255,255,255,0.05);border:1px solid var(--hairline);">' +
    '<div><div style="font-size:13px;font-weight:700;color:#ffffff;">Montar por Etapas (' + getRunBlocks().length + ')</div><div style="font-size:11px;color:var(--muted);">Defina tempo e velocidade de cada parte</div></div>' +
    '<span style="font-size:12px;font-weight:700;color:var(--accent);">Editar ›</span></button>' +
    '<button onclick="applyRunPreset(\'livre\')" class="secondary-btn" style="height:38px;margin-top:2px;font-size:12px;">Iniciar ' + escHtml(cProf.label) + ' Livre</button>' +
    '</div></div>' +

    liveHtml +

    '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;padding-top:10px;border-top:1px solid var(--hairline);text-align:center;">' +
    '<div><div class="num" style="font-size:14px;font-weight:700;color:var(--accent);">' + (prs.bestPaceSec ? (fmtPaceSec(prs.bestPaceSec) + '/km') : '--') + '</div><div style="font-size:9px;color:var(--muted);text-transform:uppercase;">Mais Rápido</div></div>' +
    '<div><div class="num" style="font-size:14px;font-weight:700;color:#ffffff;">' + prs.maxKm.toFixed(1) + ' km</div><div style="font-size:9px;color:var(--muted);text-transform:uppercase;">Mais Longe</div></div>' +
    '<div><div class="num" style="font-size:14px;font-weight:700;color:#ffffff;">' + Math.round(prs.maxMin) + ' min</div><div style="font-size:9px;color:var(--muted);text-transform:uppercase;">Mais Tempo</div></div>' +
    '</div></div>');
}

function getRunBlockProgress(elapsed) {
  var blocks = getRunBlocks();
  var acc = 0;
  for (var i = 0; i < blocks.length; i++) {
    var dur = Math.max(10, Math.round((Number(blocks[i].min) || 1) * 60));
    if (elapsed < acc + dur) {
      return { blocks: blocks, curIdx: i, blockDur: dur, remInBlock: (acc + dur) - elapsed, finishedAll: false };
    }
    acc += dur;
  }
  return { blocks: blocks, curIdx: blocks.length - 1, blockDur: 60, remInBlock: 0, finishedAll: true };
}

function renderTreadmill() {
  var day = state.days[state.activeDay];
  var elapsed = getRunElapsed();
  var isRunning = !!state.timers.runRunning;
  var cType = getCardioType();
  var cProf = CARDIO_PROFILES[cType];
  var badge = document.getElementById('cardioActiveBadge');
  setText(badge, cProf.label.toUpperCase());
  syncCardioViews();
  renderRunSpecPanel();

  var mode = state.runConfig.mode;
  document.getElementById('modeLivre').classList.toggle('active', mode === 'livre');
  document.getElementById('modeMeta').classList.toggle('active', mode === 'meta');
  var hiitBtn = document.getElementById('modeHiit');
  if (hiitBtn) {
    hiitBtn.classList.toggle('active', mode === 'hiit');
    setText(hiitBtn, cProf.hiitLabel);
  }

  var cfgStrip = document.getElementById('runConfigStrip');
  if (mode === 'meta') {
    cfgStrip.style.display = 'flex';
    setHtml(cfgStrip,
      '<span style="font-size:12px;color:var(--muted);">Meta de tempo</span>' +
      '<div class="stepper-fluid">' +
      '<button class="rep-btn" onclick="adjRunMeta(-5)">−</button>' +
      '<span class="num" style="font-size:16px;font-weight:600;">' + state.runConfig.targetMin + ' min</span>' +
      '<button class="rep-btn" onclick="adjRunMeta(5)">+</button></div>');
  } else if (mode === 'hiit') {
    cfgStrip.style.display = 'flex';
    setHtml(cfgStrip,
      '<span style="font-size:12px;color:var(--muted);">Tiro / Recuperação</span>' +
      '<div class="stepper-fluid">' +
      '<button class="cap-btn" onclick="adjHiit(15,0)">Forte ' + state.runConfig.hiitRunSec + 's</button>' +
      '<button class="cap-btn" onclick="adjHiit(0,15)">Leve ' + state.runConfig.hiitWalkSec + 's</button></div>');
  } else {
    cfgStrip.style.display = 'none';
  }

  // Mecânica 0–100% (Mob Psycho) ativada automaticamente pelos BPM ao vivo
  var hrStrip = document.getElementById('mobHrStrip');
  var hasLiveHr = bleState.connected && bleState.liveBpm > 0;
  if (hrStrip) {
    hrStrip.style.display = hasLiveHr ? 'block' : 'none';
    if (hasLiveHr) {
      var pct = getMobPercent();
      var pctLbl = document.getElementById('mobHrPctLbl');
      var metaLbl = document.getElementById('mobHrMetaLbl');
      var barFill = document.getElementById('mobHrBarFill');
      if (pctLbl) {
        pctLbl.textContent = pct + '%';
        pctLbl.classList.toggle('mob-100', pct >= 100);
        pctLbl.classList.toggle('mob-high', pct >= 80 && pct < 100);
      }
      if (metaLbl) metaLbl.textContent = pct >= 100 ? ('100% — DETERMINAÇÃO · ' + bleState.liveBpm + ' BPM') : (bleState.liveBpm + ' BPM · ' + getHrZone(bleState.liveBpm));
      if (barFill) barFill.style.width = pct + '%';
    }
  }

  var clk = document.getElementById('runClock');
  var kicker = document.getElementById('runKicker');
  var sub = document.getElementById('runSub');
  var ring = document.getElementById('runRingProg');
  var circum = 603.19;
  var ratio = 0;

  clk.classList.remove('mob-100');
  clk.classList.remove('mob-high');

  if (mode === 'blocks') {
    var bp = getRunBlockProgress(elapsed);
    var blocks = bp.blocks, curIdx = bp.curIdx, remInBlock = bp.remInBlock, blockDur = bp.blockDur, finishedAll = bp.finishedAll;
    var curB = blocks[curIdx];
    var nextB = blocks[curIdx + 1];
    activeRunTargetLabel = finishedAll
      ? 'Todas as etapas concluídas!'
      : ('Etapa ' + (curIdx + 1) + '/' + blocks.length + ' · Coloque ' + Number(curB.speed).toFixed(1) + ' km/h');
    var tb = document.getElementById('runLiveTargetBanner');
    if (tb) { tb.style.display = 'block'; setText(tb, activeRunTargetLabel); }
    ratio = finishedAll ? 1 : Math.min(1, (blockDur - remInBlock) / Math.max(1, blockDur));
    setText(kicker, finishedAll ? 'CONCLUÍDO' : ('ETAPA ' + (curIdx + 1) + ' DE ' + blocks.length));
    setText(clk, finishedAll ? fmtClock(elapsed) : fmtClock(remInBlock));
    var liveBlocksKm = calcBlocksDistanceKm(elapsed);
    var curPaceStr = curB && Number(curB.speed) > 0 ? fmtPaceSec(Math.round(3600 / Number(curB.speed))) : '';
    setText(sub, finishedAll
      ? (liveBlocksKm.toFixed(2) + ' km concluídos · Toque em Registrar')
      : (liveBlocksKm.toFixed(2) + ' km · Pace ' + curPaceStr + (nextB ? (' · Próx: ' + nextB.min + 'm a ' + Number(nextB.speed).toFixed(1) + ' km/h') : ' · Última etapa!')));
  } else if (mode === 'meta') {
    var targetS = state.runConfig.targetMin * 60;
    ratio = Math.min(1, elapsed / Math.max(1, targetS));
    setText(clk, fmtClock(Math.max(0, targetS - elapsed)));
    setText(kicker, 'META · ' + state.runConfig.targetMin + ' MIN');
    setText(sub, elapsed >= targetS ? 'Meta concluída!' : 'Decorrido ' + fmtClock(elapsed));
  } else if (mode === 'hiit') {
    var cyc = state.runConfig.hiitRunSec + state.runConfig.hiitWalkSec;
    var pos = elapsed % cyc;
    var isSprint = pos < state.runConfig.hiitRunSec;
    ratio = isSprint ? (pos / state.runConfig.hiitRunSec) : ((pos - state.runConfig.hiitRunSec) / state.runConfig.hiitWalkSec);
    setText(clk, fmtClock(elapsed));
    setText(kicker, isSprint ? 'HIIT · TIRO FORTE' : 'HIIT · CAMINHADA');
    setText(sub, getHiitPhaseText());
  } else {
    ratio = hasLiveHr ? (getMobPercent() / 100) : ((elapsed % 60) / 60);
    setText(clk, fmtClock(elapsed));
    setText(kicker, 'LIVRE');
    setText(sub, isRunning ? 'Ritmo constante' : 'Pronto para correr');
  }
  if (cType === 'corrida-rua' && gpsState.watching && elapsed > 0) {
    setText(sub, 'GPS ' + gpsState.distKm.toFixed(2) + ' km' + (gpsState.distKm >= 0.05 ? (' · ' + fmtPaceSec(elapsed / gpsState.distKm) + '/km') : ''));
  }

  if (ring) ring.style.strokeDashoffset = String(circum * (1 - ratio));
  setText(document.getElementById('runToggleBtn'), isRunning ? 'Pausar' : 'Iniciar');
}

function getHiitPhaseText() {
  var cyc = state.runConfig.hiitRunSec + state.runConfig.hiitWalkSec;
  var pos = getRunElapsed() % cyc;
  var isSprint = pos < state.runConfig.hiitRunSec;
  var rem = isSprint ? (state.runConfig.hiitRunSec - pos) : (cyc - pos);
  return (isSprint ? 'Forte ' : 'Leve ') + rem + 's';
}

function setRunTheme(t) { state.runTheme = t; saveState(); applyActiveBackground(true); renderTreadmill(); }
function setRunMode(m) { state.runConfig.mode = m; saveState(); renderTreadmill(); }
function adjRunMeta(d) { state.runConfig.targetMin = Math.max(10, Math.min(30, state.runConfig.targetMin + d)); saveState(); renderTreadmill(); }
function adjHiit(dRun, dWalk) {
  if (dRun) state.runConfig.hiitRunSec = state.runConfig.hiitRunSec >= 120 ? 30 : state.runConfig.hiitRunSec + dRun;
  if (dWalk) state.runConfig.hiitWalkSec = state.runConfig.hiitWalkSec >= 120 ? 30 : state.runConfig.hiitWalkSec + dWalk;
  saveState(); renderTreadmill();
}

var lastRunTickSec = -1;

function tickRunTimer() {
  var elapsed = getRunElapsed();
  if (state.runConfig.mode === 'hiit') {
    var cyc = state.runConfig.hiitRunSec + state.runConfig.hiitWalkSec;
    var phase = (elapsed % cyc) < state.runConfig.hiitRunSec ? 'forte' : 'leve';
    if (phase !== lastHiitPhase) {
      lastHiitPhase = phase;
      ManaSFX.cardioStage(phase === 'forte' ? 'up' : 'down');
      safeVibrate([0, 180, 80, 180]);
    }
  }
  if (state.runConfig.mode === 'blocks') {
    var blockIdx = getRunBlockProgress(elapsed).curIdx;
    if (blockIdx !== lastBlockIdx) {
      lastBlockIdx = blockIdx;
      ManaSFX.cardioStage('up');
      safeVibrate([0, 90, 60, 90]);
    }
  }
  if (state.runTheme === 'mob' && getMobPercent() >= 100 && !mobAlerted) {
    mobAlerted = true;
    ManaSFX.cardioDone();
    safeVibrate([0, 250, 100, 250]);
    toast('100% — FIGHT! ON!');
  }
  // O redesenho só acontece com a aba aberta e quando o segundo muda
  if (activeTab === 'esteira' && elapsed !== lastRunTickSec) {
    lastRunTickSec = elapsed;
    renderTreadmill();
  }
}

function ensureRunInterval() {
  clearInterval(runTimer);
  if (state.timers.runRunning) {
    runTimer = setInterval(tickRunTimer, 500);
  }
  syncWakeLock();
}

function toggleRunTimer() {
  var t = state.timers;
  if (t.runRunning) {
    t.runAccumSec = getRunElapsed();
    t.runRunning = false;
    t.runStartedAt = 0;
  } else {
    if (!getRunElapsed()) resetCardioSessionStats();
    t.runRunning = true;
    t.runStartedAt = Date.now();
  }
  saveState();
  ensureRunInterval();
  renderTreadmill();
}

function resetRunTimer() {
  clearInterval(runTimer);
  state.timers.runRunning = false;
  state.timers.runStartedAt = 0;
  state.timers.runAccumSec = 0;
  mobAlerted = false;
  resetCardioSessionStats();
  saveState();
  renderTreadmill();
}

function openRunLogSheet() {
  var elapsed = getRunElapsed();
  var isBlocks = !!(state.runConfig && state.runConfig.mode === 'blocks');
  var blocks = isBlocks ? getRunBlocks() : [];
  var blocksTotalMin = isBlocks ? blocks.reduce(function (a, b) { return a + (Number(b.min) || 0); }, 0) : 0;
  var defaultMin = elapsed >= 60 ? Number((elapsed / 60).toFixed(1)) : (isBlocks && blocksTotalMin > 0 ? Number(blocksTotalMin.toFixed(1)) : 15);
  var blocksKm = isBlocks ? calcBlocksDistanceKm(elapsed >= 10 ? elapsed : 0) : 0;
  var cType = getCardioType();
  var cProf = CARDIO_PROFILES[cType];
  var fieldsHtml = '';
  var blocksBannerHtml = '';
  if (isBlocks && blocks.length && (cType === 'esteira' || cType === 'corrida-rua' || cType === 'bike' || cType === 'eliptico')) {
    var avgPaceBlocks = (blocksKm > 0.01 && defaultMin > 0) ? fmtPaceSec(Math.round((defaultMin * 60) / blocksKm)) : '—';
    blocksBannerHtml =
      '<div style="padding:10px 12px;margin-bottom:12px;border-radius:12px;background:rgba(255,255,255,0.05);border:1px solid color-mix(in srgb, var(--accent) 42%, transparent);font-size:12px;color:rgba(240,242,250,0.92);">' +
      '<div style="font-weight:700;color:var(--accent);margin-bottom:2px;">⚡ Calculado pelas Etapas (' + blocks.length + ')</div>' +
      'Distância: <b style="color:#ffffff;">' + blocksKm.toFixed(2) + ' km</b> · Pace médio: <b style="color:#ffffff;">' + avgPaceBlocks + '</b> · Tempo: <b style="color:#ffffff;">' + defaultMin + ' min</b>' +
      '</div>';
  }

  if (cType === 'escada') {
    fieldsHtml =
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Andares subidos</label><input class="fluid-input num" id="logFloors" type="number" step="1" value="40" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Tempo (min)</label><input class="fluid-input num" id="logMin" type="number" step="1" value="' + defaultMin + '" oninput="updateRunPreview()" /></div>' +
      '</div>' +
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Nível / Velocidade (1–20)</label><input class="fluid-input num" id="logLvl" type="number" step="1" value="7" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Peso Corporal (kg)</label><input class="fluid-input num" id="logBw" type="number" step="1" value="' + state.bodyWeightKg + '" oninput="updateRunPreview()" /></div>' +
      '</div>';
  } else if (cType === 'bike') {
    var estBike = (isBlocks && blocksKm > 0.01) ? blocksKm.toFixed(2) : '8.0';
    fieldsHtml =
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Distância (km)</label><input class="fluid-input num" id="logDist" type="number" step="0.1" value="' + estBike + '" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Tempo (min)</label><input class="fluid-input num" id="logMin" type="number" step="0.5" value="' + defaultMin + '" oninput="updateRunPreview()" /></div>' +
      '</div>' +
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Resistência (Nível) / RPM</label><input class="fluid-input num" id="logLvl" type="number" step="1" value="8" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Peso Corporal (kg)</label><input class="fluid-input num" id="logBw" type="number" step="1" value="' + state.bodyWeightKg + '" oninput="updateRunPreview()" /></div>' +
      '</div>';
  } else if (cType === 'eliptico') {
    var estElip = (isBlocks && blocksKm > 0.01) ? blocksKm.toFixed(2) : '3.0';
    fieldsHtml =
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Distância (km)</label><input class="fluid-input num" id="logDist" type="number" step="0.1" value="' + estElip + '" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Tempo (min)</label><input class="fluid-input num" id="logMin" type="number" step="0.5" value="' + defaultMin + '" oninput="updateRunPreview()" /></div>' +
      '</div>' +
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Resistência (Nível)</label><input class="fluid-input num" id="logLvl" type="number" step="1" value="6" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Peso Corporal (kg)</label><input class="fluid-input num" id="logBw" type="number" step="1" value="' + state.bodyWeightKg + '" oninput="updateRunPreview()" /></div>' +
      '</div>';
  } else if (cType === 'corda') {
    fieldsHtml =
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Rounds concluídos</label><input class="fluid-input num" id="logRounds" type="number" step="1" value="6" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Tempo total (min)</label><input class="fluid-input num" id="logMin" type="number" step="1" value="' + defaultMin + '" oninput="updateRunPreview()" /></div>' +
      '</div>' +
      '<div class="fluid-field"><label>Peso Corporal (kg)</label><input class="fluid-input num" id="logBw" type="number" step="1" value="' + state.bodyWeightKg + '" oninput="updateRunPreview()" /></div>';
  } else if (cType === 'corrida-rua') {
    var estStreet = (gpsState.distKm >= 0.05)
      ? gpsState.distKm.toFixed(2)
      : ((isBlocks && blocksKm > 0.01) ? blocksKm.toFixed(2) : '5.0');
    fieldsHtml =
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Distância (km)</label><input class="fluid-input num" id="logDist" type="number" step="0.1" value="' + estStreet + '" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Tempo (min)</label><input class="fluid-input num" id="logMin" type="number" step="0.5" value="' + defaultMin + '" oninput="updateRunPreview()" /></div>' +
      '</div>' +
      '<div class="fluid-field"><label>Peso Corporal (kg)</label><input class="fluid-input num" id="logBw" type="number" step="1" value="' + state.bodyWeightKg + '" oninput="updateRunPreview()" /></div>';
  } else {
    var estTread = (isBlocks && blocksKm > 0.01) ? blocksKm.toFixed(2) : '2.5';
    fieldsHtml =
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Distância (km)</label><input class="fluid-input num" id="logDist" type="number" step="0.1" value="' + estTread + '" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Tempo (min)</label><input class="fluid-input num" id="logMin" type="number" step="0.5" value="' + defaultMin + '" oninput="updateRunPreview()" /></div>' +
      '</div>' +
      '<div class="fluid-grid-2">' +
      '<div class="fluid-field"><label>Inclinação (%)</label><input class="fluid-input num" id="logInc" type="number" step="0.5" value="2" oninput="updateRunPreview()" /></div>' +
      '<div class="fluid-field"><label>Peso Corporal (kg)</label><input class="fluid-input num" id="logBw" type="number" step="1" value="' + state.bodyWeightKg + '" oninput="updateRunPreview()" /></div>' +
      '</div>';
  }

  var hasHealth = !!(window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Health);
  var prefillBandKcal = bleState.sessionKcal >= 10 ? String(Math.round(bleState.sessionKcal)) : '';
  openSheet(
    '<div class="sheet-title">Registrar ' + escHtml(cProf.label) + '</div>' +
    blocksBannerHtml +
    fieldsHtml +
    '<div class="fluid-field"><label>Calorias Huawei Band 10 (opcional)</label>' +
    '<div style="display:flex;gap:8px;align-items:center;">' +
    '<input class="fluid-input num" id="logBandKcal" type="number" value="' + prefillBandKcal + '" placeholder="Deixe vazio para estimativa" />' +
    (hasHealth ? '<button class="secondary-btn" style="width:auto;padding:0 12px;height:38px;font-size:11px;flex-shrink:0;" onclick="syncHuaweiHealthConnect()">⌚ Health Connect</button>' : '') +
    '</div></div>' +
    '<div id="runCalcPreview" style="font-size:12px;color:var(--accent);margin-bottom:14px;"></div>' +
    '<div class="sheet-actions-row">' +
    '<button class="secondary-btn" onclick="useTimerInLog()">Usar tempo</button>' +
    '<button class="primary-btn" style="margin-top:0;height:44px;" onclick="saveRunLog()">Salvar Cardio</button>' +
    '</div>'
  );
  updateRunPreview();
}

async function syncHuaweiHealthConnect() {
  var Health = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Health;
  if (!Health) {
    toast('Disponível no APK Android com Health Connect ativado no Huawei Health.');
    return;
  }
  try {
    var avail = await Health.isAvailable();
    if (!avail || !avail.available) {
      toast('Instale/ative o Google Health Connect no Android.');
      return;
    }
    await Health.requestAuthorization({
      read: ['calories', 'distance', 'heartRate'],
      write: []
    });
    var end = new Date();
    var start = new Date(end.getTime() - 2 * 60 * 60 * 1000);
    var opts = { startDate: start.toISOString(), endDate: end.toISOString() };
    var calRes = await Health.queryAggregated({ dataType: 'calories', startDate: opts.startDate, endDate: opts.endDate }).catch(function () { return null; });
    var distRes = await Health.queryAggregated({ dataType: 'distance', startDate: opts.startDate, endDate: opts.endDate }).catch(function () { return null; });
    var gotAny = false;
    if (calRes && calRes.samples && calRes.samples.length) {
      var totalKcal = Math.round(calRes.samples.reduce(function (a, s) { return a + (Number(s.value) || 0); }, 0));
      if (totalKcal > 0) {
        var kEl = document.getElementById('logBandKcal');
        if (kEl) kEl.value = String(totalKcal);
        gotAny = true;
      }
    }
    if (distRes && distRes.samples && distRes.samples.length) {
      var totalM = distRes.samples.reduce(function (a, s) { return a + (Number(s.value) || 0); }, 0);
      if (totalM >= 100) {
        var dEl = document.getElementById('logDist');
        if (dEl) dEl.value = (totalM / 1000).toFixed(2);
        gotAny = true;
      }
    }
    updateRunPreview();
    toast(gotAny ? 'Dados puxados da Band 10 (Health Connect)!' : 'Nenhum treino recente encontrado no Health Connect.');
  } catch (e) {
    toast('Autorize o ManaZone no Health Connect do Android.');
  }
}
window.syncHuaweiHealthConnect = syncHuaweiHealthConnect;

function useTimerInLog() {
  var elapsed = getRunElapsed();
  var el = document.getElementById('logMin');
  if (el) el.value = String(Math.max(1, Number((elapsed / 60).toFixed(1))));
  if (state.runConfig && state.runConfig.mode === 'blocks') {
    var dEl = document.getElementById('logDist');
    var km = calcBlocksDistanceKm(elapsed);
    if (dEl && km > 0.01) dEl.value = km.toFixed(2);
  }
  updateRunPreview();
}

function updateRunPreview() {
  var cType = getCardioType();
  var mins = parseFloat((document.getElementById('logMin') || {}).value) || 0;
  var bw = parseFloat((document.getElementById('logBw') || {}).value) || 75;
  var prev = document.getElementById('runCalcPreview');
  if (!prev) return;
  if (cType === 'escada') {
    var fl = parseInt((document.getElementById('logFloors') || {}).value, 10) || 0;
    var lvl = parseInt((document.getElementById('logLvl') || {}).value, 10) || 7;
    var kcal = Math.round(mins * bw * 0.14 * (0.85 + lvl * 0.03));
    prev.textContent = fl + ' andares · Nível ' + lvl + ' · Est.: ' + kcal + ' kcal';
  } else if (cType === 'corda') {
    var rds = parseInt((document.getElementById('logRounds') || {}).value, 10) || 0;
    var kcalC = Math.round(mins * bw * 0.17);
    prev.textContent = rds + ' rounds · ~' + (mins * 110) + ' saltos · Est.: ' + kcalC + ' kcal';
  } else if (cType === 'bike' || cType === 'eliptico') {
    var d = parseFloat((document.getElementById('logDist') || {}).value) || 0;
    var lv = parseInt((document.getElementById('logLvl') || {}).value, 10) || 6;
    var spdB = mins > 0 ? (d / (mins / 60)).toFixed(1) : '0.0';
    var paceB = (d > 0.01 && mins > 0) ? fmtPaceSec(Math.round((mins * 60) / d)) : '—';
    var kcalB = Math.round(mins * bw * (cType === 'bike' ? 0.11 : 0.12) * (0.85 + lv * 0.025));
    prev.textContent = 'Vel: ' + spdB + ' km/h · Pace médio: ' + paceB + ' · Est.: ' + kcalB + ' kcal';
  } else {
    var dist = parseFloat((document.getElementById('logDist') || {}).value) || 0;
    var inc = parseFloat((document.getElementById('logInc') || {}).value) || 0;
    var spd = mins > 0 ? (dist / (mins / 60)).toFixed(1) : '0.0';
    var paceStr = (dist > 0.01 && mins > 0) ? fmtPaceSec(Math.round((mins * 60) / dist)) : '—';
    var kcalE = Math.round(dist * bw * (1.03 + inc * 0.04));
    prev.textContent = 'Vel: ' + spd + ' km/h · Pace médio: ' + paceStr + ' · Est.: ' + kcalE + ' kcal';
  }
}

function saveRunLog() {
  var cType = getCardioType();
  var cProf = CARDIO_PROFILES[cType];
  var mins = parseFloat((document.getElementById('logMin') || {}).value) || 0;
  var bw = parseFloat((document.getElementById('logBw') || {}).value) || 75;
  var bandRaw = ((document.getElementById('logBandKcal') || {}).value || '').trim();
  if (mins <= 0) { toast('Informe o tempo do cardio'); return; }
  state.bodyWeightKg = bw;

  var dist = 0, est = 0, titleStr = '', sumStr = '';
  if (cType === 'escada') {
    var fl = parseInt((document.getElementById('logFloors') || {}).value, 10) || 0;
    var lvl = parseInt((document.getElementById('logLvl') || {}).value, 10) || 7;
    dist = Number((fl * 0.03).toFixed(2));
    est = Math.round(mins * bw * 0.14 * (0.85 + lvl * 0.03));
    titleStr = 'Escada (' + fl + ' andares)';
    sumStr = 'Andares: ' + fl + ' · Nível ' + lvl;
  } else if (cType === 'corda') {
    var rds = parseInt((document.getElementById('logRounds') || {}).value, 10) || 0;
    dist = Number((mins * 0.15).toFixed(2));
    est = Math.round(mins * bw * 0.17);
    titleStr = 'Pular Corda (' + rds + ' rounds)';
    sumStr = 'Rounds: ' + rds + ' · ~' + (mins * 110) + ' saltos';
  } else if (cType === 'bike' || cType === 'eliptico') {
    dist = parseFloat((document.getElementById('logDist') || {}).value) || 0;
    var lv = parseInt((document.getElementById('logLvl') || {}).value, 10) || 6;
    var spdB = mins > 0 ? (dist / (mins / 60)).toFixed(1) : '0.0';
    est = Math.round(mins * bw * (cType === 'bike' ? 0.11 : 0.12) * (0.85 + lv * 0.025));
    titleStr = cProf.label + ' — ' + dist.toFixed(1) + ' km';
    sumStr = 'Vel: ' + spdB + ' km/h · Nível ' + lv;
  } else if (cType === 'corrida-rua') {
    dist = parseFloat((document.getElementById('logDist') || {}).value) || 0;
    var spdR = mins > 0 ? (dist / (mins / 60)).toFixed(1) : '0.0';
    var paceR = dist > 0 ? (mins / dist).toFixed(1) : '0.0';
    est = Math.round(dist * bw * 1.05);
    titleStr = 'Corrida na Rua — ' + dist.toFixed(2) + ' km';
    sumStr = 'Vel: ' + spdR + ' km/h · Pace: ' + paceR + ' min/km';
  } else {
    dist = parseFloat((document.getElementById('logDist') || {}).value) || 0;
    var inc = parseFloat((document.getElementById('logInc') || {}).value) || 0;
    var spd = mins > 0 ? (dist / (mins / 60)).toFixed(1) : '0.0';
    var pace = dist > 0 ? (mins / dist).toFixed(1) : '0.0';
    est = Math.round(dist * bw * (1.03 + inc * 0.04));
    titleStr = 'Esteira (' + state.days[state.activeDay].short + ') — ' + dist.toFixed(2) + ' km';
    sumStr = 'Vel: ' + spd + ' km/h · Pace: ' + pace + ' min/km · Inclinação: ' + inc + '%';
  }

  var finalKcal = bandRaw ? parseInt(bandRaw, 10) : est;
  var hrSuffix = '';
  if (bleState.bpmCount > 0) {
    var avgBpm = Math.round(bleState.bpmSum / bleState.bpmCount);
    hrSuffix = ' · BPM méd: ' + avgBpm + ' (máx: ' + bleState.bpmMax + ')';
  }
  var prevBestPace = (cType === 'esteira' || cType === 'corrida-rua') ? getRunPrStats().bestPaceSec : 0;
  var curPaceSec = (dist >= 0.5 && mins > 0) ? Math.round((mins * 60) / dist) : 0;
  var isPacePr = !!(curPaceSec && dist >= 1 && (!prevBestPace || curPaceSec < prevBestPace - 1));
  var floorsVal = (cType === 'escada') ? (parseInt((document.getElementById('logFloors') || {}).value, 10) || 0) : 0;
  var entry = {
    id: String(Date.now()),
    ts: Date.now(),
    type: 'esteira',
    cardioType: cType,
    km: dist,
    mins: mins,
    floors: floorsVal,
    paceSec: curPaceSec,
    mob100: bleState.mob100,
    date: new Date().toLocaleDateString('pt-BR'),
    title: titleStr,
    duration: mins + ' min',
    summary: sumStr + ' · ' + finalKcal + ' kcal' + (bandRaw ? ' (Huawei Band 10)' : ' (est.)') + hrSuffix
  };
  if (typeof computeCardioXp === 'function') entry.xpEarned = computeCardioXp(entry);
  state.history.unshift(entry);
  stopStreetGps();
  resetRunTimer(); // também zera BPM, calorias e distância desta sessão
  renderHistory(); closeSheet();
  var xpMsg = entry.xpEarned ? (' (+' + entry.xpEarned + ' XP)') : '';
  toast(isPacePr ? ('NOVO PR DE PACE! ' + fmtPaceSec(curPaceSec) + '/km' + xpMsg) : (cProf.label + ' salvo!' + xpMsg));
  pushSupabaseSync(true);
  pushRankingEntry(true);
}
