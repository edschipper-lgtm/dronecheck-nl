'use strict';
const $ = id => document.getElementById(id);
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const DRONE_IMAGES = {
  'DJI Mavic 4 Pro': 'assets/drones/mavic4pro.png',
  'DJI Avata 360': 'assets/drones/avata360.png',
  'DJI Mini 5 Pro': 'assets/drones/mini5pro.png',
  'DJI Neo 2': 'assets/drones/neo2.png',
  'DJI Neo': 'assets/drones/neo.png'
};

function droneImageFor(name) {
  const n = String(name || '').toLowerCase();
  if (n.includes('mavic 4')) return DRONE_IMAGES['DJI Mavic 4 Pro'];
  if (n.includes('avata 360')) return DRONE_IMAGES['DJI Avata 360'];
  if (n.includes('mini 5')) return DRONE_IMAGES['DJI Mini 5 Pro'];
  if (n.includes('neo 2')) return DRONE_IMAGES['DJI Neo 2'];
  if (n.includes('neo')) return DRONE_IMAGES['DJI Neo'];
  return DRONE_IMAGES['DJI Mavic 4 Pro'];
}

const DRONE_SPECS = {
  'DJI Mavic 4 Pro': { klasse: 'C2', gewicht: 'ca. 1.063 g (MTOM 1.085 g)', vliegtijd: 'Max. 51 minuten (45 min zweeftijd)', camera: 'Triple camera: 100 MP 4/3 CMOS Hasselblad', video: 'Tot 6K/60fps & 4K/120fps', snelheid: 'Max. 25 m/s, windbestendig tot 12 m/s', transmissie: 'O4+ (tot 15 km CE)' },
  'DJI Avata 360': { klasse: 'C1', gewicht: 'ca. 455 g', vliegtijd: 'Max. ca. 22 min zweeftijd', camera: 'Dual 1/1.1" CMOS 360°-sensors', video: '360° tot 8K/60fps', snelheid: 'Max. 18 m/s', transmissie: 'O4+ / Wi-Fi 6' },
  'DJI Mini 5 Pro': { klasse: 'C0', gewicht: 'ca. 249,9 g', vliegtijd: 'Max. 36 min', camera: '1" CMOS, 50 MP', video: 'Tot 4K/120fps', snelheid: 'Max. 18 m/s, windbestendig tot 12 m/s', transmissie: 'O4+' },
  'DJI Neo 2': { klasse: 'C0', gewicht: 'ca. 151 g', vliegtijd: 'Max. ca. 19 minuten', camera: 'Compacte camera-drone (C0)', video: 'Gestabiliseerde video', snelheid: 'Compacte palm-launch drone', transmissie: 'O4 / Wi-Fi' },
  'DJI Neo': { klasse: 'C0', gewicht: 'ca. 135 g', vliegtijd: 'Max. ca. 18 minuten', camera: 'Ultralichte palm-launch drone (C0)', video: 'Gestabiliseerde video', snelheid: 'Lichtgewicht', transmissie: 'Wi-Fi / O4' }
};

function openDroneSpecsModal(drone) {
  const modal = $('droneSpecsModal');
  if (!modal || !drone) return;
  const img = droneImageFor(drone.name);
  const specs = DRONE_SPECS[drone.name] || null;
  $('droneSpecsTitle').textContent = drone.name;
  $('droneSpecsImg').src = img;
  $('droneSpecsImg').alt = drone.name;
  $('droneSpecsBody').innerHTML = specs
    ? `<table class="specs-table">
        <tr><th>EU C-klasse</th><td>${escapeHtml(drone.cls || specs.klasse)}</td></tr>
        <tr><th>Gewicht</th><td>${escapeHtml(drone.weight ? drone.weight + ' g' : specs.gewicht)}</td></tr>
        <tr><th>Vliegtijd</th><td>${escapeHtml(specs.vliegtijd)}</td></tr>
        <tr><th>Camera</th><td>${escapeHtml(specs.camera)}</td></tr>
        <tr><th>Video</th><td>${escapeHtml(specs.video)}</td></tr>
        <tr><th>Snelheid / wind</th><td>${escapeHtml(specs.snelheid)}</td></tr>
        <tr><th>Transmissie</th><td>${escapeHtml(specs.transmissie)}</td></tr>
      </table>`
    : `<table class="specs-table"><tr><th>EU C-klasse</th><td>${escapeHtml(drone.cls || 'Onbekend')}</td></tr></table>`;
  modal.hidden = false;
}
$('closeDroneSpecsModal')?.addEventListener('click', () => { $('droneSpecsModal').hidden = true; });
$('droneSpecsModal')?.addEventListener('click', e => { if (e.target === $('droneSpecsModal')) $('droneSpecsModal').hidden = true; });

function formatDateNL(val) {
  if (!val) return '';
  const m = String(val).trim().match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  return m ? `${m[3].padStart(2, '0')}-${m[2].padStart(2, '0')}-${m[1]}` : String(val).trim();
}

let drones;
try { drones = JSON.parse(localStorage.getItem('dronecheck_drones') || 'null'); } catch {}
if (!Array.isArray(drones) || !drones.length) {
  drones = [
    { name: 'DJI Mavic 4 Pro', cls: 'C2', weight: 1063 },
    { name: 'DJI Avata 360', cls: 'C1', weight: 455 },
    { name: 'DJI Mini 5 Pro', cls: 'C0', weight: 249 },
    { name: 'DJI Neo 2', cls: 'C0', weight: 151 },
    { name: 'DJI Neo', cls: 'C0', weight: 135 }
  ];
}
function saveDrones() { localStorage.setItem('dronecheck_drones', JSON.stringify(drones)); }

let rdwNumber = localStorage.getItem('dronecheck_rdw') || '';
let rdwExpiry = localStorage.getItem('dronecheck_rdw_expiry') || '';
function renderRdw() {
  $('rdwDisplay').textContent = !rdwNumber
    ? 'Niet ingesteld (nummer en einddatum verplicht)'
    : rdwExpiry ? `${rdwNumber} · Geldig tot ${formatDateNL(rdwExpiry)}` : `${rdwNumber} · ⚠️ Einddatum ontbreekt`;
}
renderRdw();

const rdwModal = $('rdwModal');
$('editRdwBtn').onclick = () => { $('rdwInput').value = rdwNumber; $('rdwExpiryInput').value = rdwExpiry; rdwModal.hidden = false; };
$('cancelRdwBtn').onclick = () => { rdwModal.hidden = true; };
rdwModal.addEventListener('click', e => { if (e.target === rdwModal) rdwModal.hidden = true; });
$('saveRdwBtn').onclick = () => {
  const num = $('rdwInput').value.trim(), exp = $('rdwExpiryInput').value.trim();
  if (!num || !exp) { alert('Vul zowel het RDW exploitantnummer als de einddatum in.'); return; }
  rdwNumber = num; rdwExpiry = exp;
  localStorage.setItem('dronecheck_rdw', rdwNumber); localStorage.setItem('dronecheck_rdw_expiry', rdwExpiry);
  renderRdw(); rdwModal.hidden = true;
};

const DB_NAME = 'DroneCheckCertsDB', STORE_NAME = 'certs';
const DEFAULT_CERTS = [
  { id: 'a1a3', title: 'A1/A3 Certificaat', note: 'Open categorie', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'a2', title: 'A2 Certificaat', note: 'Open categorie', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'zelftraining', title: 'Verklaring zelftraining', note: 'EASA OPEN A2', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'praktijk_a2', title: 'Praktijkzelf-training EASA OPEN A2', note: 'EASA OPEN A2', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'specific', title: 'Specific Categorie / PDRA / STS', note: 'Overig certificaat', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'other', title: 'Overig certificaat / ontheffing', note: 'Overig', fileName: '', dataUrl: '', updatedAt: '' }
];
let certs = [], dbPromise = null, activeCertEditId = null;
const certEditModal = $('certEditModal'), pdfModal = $('pdfModal');

function openCertsDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => { const db = req.result; if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME, { keyPath: 'id' }); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}
async function putCert(cert) {
  try { const db = await openCertsDB(); db.transaction(STORE_NAME, 'readwrite').objectStore(STORE_NAME).put(cert); } catch {}
}
async function loadCerts() {
  try {
    const db = await openCertsDB();
    const items = await new Promise((resolve, reject) => {
      const r = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll();
      r.onsuccess = () => resolve(r.result || []); r.onerror = () => reject(r.error);
    });
    certs = items.length ? items : DEFAULT_CERTS.map(c => ({ ...c }));
    for (const extra of DEFAULT_CERTS) {
      if (!certs.some(x => x.id === extra.id)) { certs.push({ ...extra }); await putCert(extra); }
    }
  } catch { certs = DEFAULT_CERTS.map(c => ({ ...c })); }
  renderCerts();
}
function openCertEdit(id) {
  const c = certs.find(x => x.id === id); if (!c) return;
  activeCertEditId = id;
  $('certNameInput').value = c.title || ''; $('certNoteInput').value = c.note || ''; $('certExpiryInput').value = c.expiry || ''; $('certFileInput').value = '';
  certEditModal.hidden = false;
}
$('cancelCertEditBtn').onclick = () => { certEditModal.hidden = true; };
certEditModal.addEventListener('click', e => { if (e.target === certEditModal) certEditModal.hidden = true; });
$('saveCertEditBtn').onclick = async () => {
  const c = certs.find(x => x.id === activeCertEditId); if (!c) return;
  const isExempt = c.id === 'zelftraining' || c.id === 'praktijk_a2';
  const exp = $('certExpiryInput').value.trim();
  if (!exp && !isExempt) { alert('Vul de verplichte einddatum / geldig tot in.'); return; }
  c.title = $('certNameInput').value.trim() || c.title; c.note = $('certNoteInput').value.trim(); c.expiry = exp;
  const file = $('certFileInput').files?.[0];
  if (file) {
    c.fileName = file.name;
    c.dataUrl = await new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = reject; r.readAsDataURL(file); });
  }
  await putCert(c); renderCerts(); certEditModal.hidden = true;
};
function openPdfViewer(cert) {
  if (!cert?.dataUrl) return;
  $('pdfTitle').textContent = '📄 ' + (cert.title || 'Certificaat');
  $('pdfFrame').src = cert.dataUrl; $('pdfDownloadLink').href = cert.dataUrl; $('pdfDownloadLink').download = cert.fileName || 'certificaat.pdf';
  pdfModal.hidden = false;
}
$('closePdfModal').onclick = () => { pdfModal.hidden = true; $('pdfFrame').src = ''; };
pdfModal.addEventListener('click', e => { if (e.target === pdfModal) { pdfModal.hidden = true; $('pdfFrame').src = ''; } });
function renderCerts() {
  const grid = $('certsGrid'); if (!grid) return;
  grid.innerHTML = certs.map(c => `<div class="cert-card"><div class="cert-card-top"><div class="cert-title">${escapeHtml(c.title)}</div><div class="cert-meta">${escapeHtml(c.note || '')}</div><div class="cert-meta">${c.expiry ? '📅 Geldig tot: <strong>' + escapeHtml(formatDateNL(c.expiry)) + '</strong>' : '⚠️ Einddatum / optioneel'}</div><div class="cert-meta">${c.dataUrl ? '✅ ' + escapeHtml(c.fileName || 'PDF') : '⚠️ Geen PDF'}</div></div><div class="cert-actions">${c.dataUrl ? `<button type="button" data-cert-view="${escapeHtml(c.id)}">👁️ Bekijken</button>` : ''}<button type="button" class="secondary" data-cert-edit="${escapeHtml(c.id)}">✏️ Wijzigen / PDF</button></div></div>`).join('');
  grid.querySelectorAll('[data-cert-edit]').forEach(b => { b.onclick = () => openCertEdit(b.dataset.certEdit); });
  grid.querySelectorAll('[data-cert-view]').forEach(b => { b.onclick = () => openPdfViewer(certs.find(x => x.id === b.dataset.certView)); });
}

function renderOwnedDroneTiles() {
  const wrap = $('ownedDroneTiles'); if (!wrap) return;
  wrap.innerHTML = drones.map((d, i) => `<article class="drone-tile clickable" data-drone-idx="${i}" style="border-top-color:#1267bd;"><div class="drone-photo-wrap"><img class="drone-photo" src="${escapeHtml(droneImageFor(d.name))}" alt="${escapeHtml(d.name)}"></div><div class="drone-name">${escapeHtml(d.name)}</div><div><span class="drone-class">${escapeHtml(d.cls || '')}</span></div></article>`).join('');
  wrap.querySelectorAll('[data-drone-idx]').forEach(el => { el.onclick = () => openDroneSpecsModal(drones[Number(el.dataset.droneIdx)]); });
}
function renderManageList() {
  const list = $('manageList'); if (!list) return;
  list.innerHTML = drones.map((d, i) => `<div class="modal-item"><div class="modal-item-info"><img src="${escapeHtml(droneImageFor(d.name))}" alt=""><div><b>${escapeHtml(d.name)}</b><br><small>${escapeHtml(d.cls || '')}</small></div></div><button class="danger" type="button" data-remove="${i}">Verwijderen</button></div>`).join('');
  list.querySelectorAll('[data-remove]').forEach(b => { b.onclick = () => { drones.splice(+b.dataset.remove, 1); saveDrones(); renderManageList(); renderOwnedDroneTiles(); renderDroneTiles(null); reset(); }; });
}

const selectedDroneNames = new Set();
function clearDroneSelectErrors() {
  const card = $('results')?.closest('.card, section'); if (card) card.classList.remove('input-error');
  document.querySelectorAll('.drone-select-cb.input-error, .drone-select-wrap.input-error').forEach(el => el.classList.remove('input-error'));
}
document.addEventListener('change', e => {
  const t = e.target;
  if (t?.classList?.contains('drone-select-cb')) {
    const name = t.getAttribute('data-drone-name');
    if (name) { if (t.checked) selectedDroneNames.add(name); else selectedDroneNames.delete(name); }
    if (selectedDroneNames.size > 0) clearDroneSelectErrors();
  }
});
window.renderDroneTiles = function renderDroneTiles(evaluation = null) {
  const res = $('results'); if (!res) return;
  res.innerHTML = drones.map(d => {
    const state = evaluation ? evaluation.state : '';
    const dot = evaluation ? evaluation.icon : '⏳';
    const labelText = evaluation ? evaluation.labelText : 'NOG NIET GECONTROLEERD';
    const reason = evaluation ? evaluation.reason : 'Klik op "Controleer mijn drones" voor een check.';
    const isSelected = selectedDroneNames.has(d.name);
    return `<article class="drone-tile ${state}" data-drone-name="${escapeHtml(d.name)}"><label class="drone-select-wrap"><input type="checkbox" class="drone-select-cb" data-drone-name="${escapeHtml(d.name)}" ${isSelected ? 'checked' : ''}><span>Selecteer voor check</span></label><div class="drone-photo-wrap"><img class="drone-photo" src="${escapeHtml(droneImageFor(d.name))}" alt="${escapeHtml(d.name)}"></div><div class="drone-name">${escapeHtml(d.name)}</div><div><span class="drone-class">${escapeHtml(d.cls || '')}</span></div><div class="tile-status">${dot} ${escapeHtml(labelText)}</div><p class="tile-reason">${escapeHtml(reason)}</p></article>`;
  }).join('');
};

function reset() {
  $('status').textContent = 'Gegevens gewijzigd. Controleer opnieuw.';
  renderDroneTiles(null);
  $('details').textContent = 'Voer de controle opnieuw uit.';
  renderInfraWarning(null);
  const nb = $('notamBox'); if (nb) { nb.hidden = true; nb.innerHTML = ''; }
  renderNatura2000(null);
  const zw = $('zonesMapWrap'); if (zw) zw.hidden = true;
  const dl = $('daylightBox'); if (dl) { dl.hidden = true; dl.innerHTML = ''; }
  const zc = $('zonesMapCard'); if (zc) { zc.hidden = true; zc.classList.remove('danger-border', 'warn-border'); }
}

let addrTimer = null;
async function updateAddress() {
  const lat = +$('lat').value, lon = +$('lon').value, el = $('addressText');
  if (!el) return;
  el.textContent = 'Adres wordt opgehaald…';
  clearTimeout(addrTimer);
  addrTimer = setTimeout(async () => {
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=nl`, { cache: 'no-store' });
      const d = await r.json();
      el.textContent = d.display_name || 'Adres niet gevonden.';
    } catch { el.textContent = 'Adres kon niet worden opgehaald.'; }
  }, 300);
}

function setCurrentDateTimeFields(force = false) {
  const now = new Date();
  const dPart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const hh = String(now.getHours()).padStart(2, '0');
  const mmRounded = String(Math.floor(now.getMinutes() / 5) * 5).padStart(2, '0');
  const dEl = $('whenDate'), hEl = $('whenHour'), mEl = $('whenMin'), wEl = $('when');
  if (dEl && (force || !dEl.dataset.userEdited)) dEl.value = dPart;
  if (hEl && (force || !hEl.dataset.userEdited)) hEl.value = hh;
  if (mEl && (force || !mEl.dataset.userEdited)) mEl.value = mmRounded;
  if (wEl) wEl.value = `${dEl?.value || dPart}T${hEl?.value || hh}:${mEl?.value || mmRounded}`;
}

(function initSplitDateTime() {
  setCurrentDateTimeFields(true);
  const dEl = $('whenDate'), hEl = $('whenHour'), mEl = $('whenMin'), wEl = $('when');
  const syncWhen = () => { if (dEl?.value && wEl) wEl.value = `${dEl.value}T${hEl.value}:${mEl.value}`; };
  ['change', 'input'].forEach(ev => {
    dEl?.addEventListener(ev, () => { dEl.dataset.userEdited = '1'; syncWhen(); });
    hEl?.addEventListener(ev, () => { hEl.dataset.userEdited = '1'; syncWhen(); });
    mEl?.addEventListener(ev, () => { mEl.dataset.userEdited = '1'; syncWhen(); });
  });
})();

function requestGpsLocation(silent = false) {
  if (!navigator.geolocation) { if (!silent) alert('GPS niet beschikbaar.'); return; }
  navigator.geolocation.getCurrentPosition(p => {
    const lat = p.coords.latitude, lon = p.coords.longitude;
    $('lat').value = lat.toFixed(6); $('lon').value = lon.toFixed(6);
    $('lat').dispatchEvent(new Event('change', { bubbles: true }));
    if (typeof window.droneMapCenter === 'function') window.droneMapCenter(lat, lon);
    reset(); updateAddress();
  }, () => { if (!silent) alert('GPS niet beschikbaar.'); }, { enableHighAccuracy: true, timeout: 8000 });
}
$('gps').onclick = () => requestGpsLocation(false);

['lat', 'lon'].forEach(id => $(id).addEventListener('change', () => { reset(); updateAddress(); }));
['when', 'height'].forEach(id => $(id).addEventListener('change', () => { if (id === 'height' && Number($('height').value) > 0) $('height').classList.remove('input-error'); reset(); }));
$('height').addEventListener('input', () => { if (Number($('height').value) > 0) $('height').classList.remove('input-error'); });

const manageModal = $('manageModal');
$('openManageModal').onclick = () => { renderManageList(); manageModal.hidden = false; };
$('closeManageModal').onclick = () => { manageModal.hidden = true; };
manageModal.addEventListener('click', e => { if (e.target === manageModal) manageModal.hidden = true; });
$('presetModel').onchange = () => {
  const val = $('presetModel').value; if (!val) return;
  $('name').value = val;
  if (val.includes('Mavic 4')) { $('class').value = 'C2'; $('weight').value = 1063; }
  else if (val.includes('Avata 360')) { $('class').value = 'C1'; $('weight').value = 455; }
  else if (val.includes('Mini 5')) { $('class').value = 'C0'; $('weight').value = 249; }
  else if (val.includes('Neo 2')) { $('class').value = 'C0'; $('weight').value = 151; }
  else { $('class').value = 'C0'; $('weight').value = 135; }
};
$('add').onclick = () => {
  const n = $('name').value.trim(); if (!n) return;
  drones.push({ name: n, cls: $('class').value, weight: Number($('weight').value) || null });
  $('name').value = ''; $('weight').value = ''; $('presetModel').value = '';
  saveDrones(); renderManageList(); renderOwnedDroneTiles(); renderDroneTiles(null); reset();
};

renderOwnedDroneTiles(); renderDroneTiles(null); updateAddress(); requestGpsLocation(true); loadCerts();

const service = 'https://services-eu1.arcgis.com/OtUwzhpKSdeXgRIB/ArcGIS/rest/services/Airspaces_data/FeatureServer';
const layers = [
  [7, 'Vliegveldverkeersgebied'], [15, 'Gecontroleerd vliegveldgebied'], [19, 'Verboden luchtvaartgebied'],
  [18, 'Beperkt luchtvaartgebied'], [17, 'Gevaarlijk luchtvaartgebied'], [3, 'Tijdelijk gereserveerd luchtruim'],
  [5, 'Tijdelijk beperkt luchtruim'], [13, 'Gecontroleerd luchtruim op hoogte'], [14, 'Naderingsgebied'], [1, 'Laagvlieggebied']
];

async function fetchLayer(id, label, lat, lon) {
  const q = new URLSearchParams({ f: 'json', where: '1=1', geometry: JSON.stringify({ x: lon, y: lat, spatialReference: { wkid: 4326 } }), geometryType: 'esriGeometryPoint', inSR: '4326', spatialRel: 'esriSpatialRelIntersects', outFields: '*', returnGeometry: 'true', outSR: '4326' });
  const r = await fetch(`${service}/${id}/query?${q}`, { cache: 'no-store' });
  if (!r.ok) throw Error('HTTP ' + r.status);
  const d = await r.json();
  if (d.error) throw Error(d.error.message || 'Bronfout');
  return (d.features || []).map(f => ({ label, p: f.attributes || {}, geometry: f.geometry || null }));
}

function assess(p, h) {
  const v = p.LowerLimit, u = String(p.LowerLimitUnit || '').toUpperCase(), r = String(p.LowerLimitReference || '').toUpperCase();
  if (r === 'SFC' || r === 'GND' || String(v).toUpperCase() === 'SFC' || (Number(v) === 0 && r === 'AGL')) return { status: 'relevant' };
  const n = Number(v);
  if (!Number.isFinite(n)) return { status: 'unknown' };
  if (u === 'FL' || r === 'STD') return { status: 'higher' };
  const m = u === 'FT' ? n * 0.3048 : u === 'M' ? n : null;
  if (m === null) return { status: 'unknown' };
  return (r === 'AGL' && m > h + 20) ? { status: 'higher' } : { status: 'relevant' };
}

async function searchAddress() {
  const q = $('addressInput')?.value.trim(); if (!q) return;
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=nl&q=${encodeURIComponent(q)}`, { cache: 'no-store' });
  const list = await r.json();
  if (!list?.length) return;
  const item = list[0];
  $('lat').value = Number(item.lat).toFixed(6); $('lon').value = Number(item.lon).toFixed(6);
  $('addressText').textContent = item.display_name || q;
  $('lat').dispatchEvent(new Event('change'));
  if (typeof window.droneMapCenter === 'function') window.droneMapCenter(Number(item.lat), Number(item.lon));
  reset();
}
$('searchAddressBtn')?.addEventListener('click', searchAddress);

async function checkInfrastructure(lat, lon, radiusMeters) {
  const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 15000);
  const query = `[out:json][timeout:12];(way["highway"~"^(motorway|motorway_link|trunk|trunk_link)$"](around:${r},${lat},${lon});way["railway"="rail"](around:${r},${lat},${lon}););out tags geom;`;
  const resp = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(query), cache: 'no-store' });
  if (!resp.ok) throw new Error('Overpass HTTP ' + resp.status);
  const data = await resp.json();
  const els = Array.isArray(data.elements) ? data.elements : [];
  return { highways: els.filter(e => e.tags && /^(motorway|motorway_link|trunk|trunk_link)$/.test(e.tags.highway || '')), railways: els.filter(e => e.tags && e.tags.railway === 'rail'), radius: r };
}

let zonesMapInstance = null, zonesLayerGroup = null;
function distanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000, toRad = d => d * Math.PI / 180;
  const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lon2 - lon1) / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
function evaluateExternalZoneRisks(lat, lon, radiusMeters) {
  const r = Number(radiusMeters) || 1000;
  const milList = Array.isArray(window.__lastMilFeatures) ? window.__lastMilFeatures : [];
  const airNames = [];
  if (r > 500 && distanceMeters(lat, lon, 52.2448, 6.0468) <= r + 5000) airNames.push('ATZ Teuge (EHTE)');
  return { hasMil: milList.length > 0, hasAir: airNames.length > 0, milNames: milList.map(f => f.name).filter(Boolean), airNames, hasRisk: milList.length > 0 || airNames.length > 0 };
}
function applyZoneRisksToDroneCards(riskInfo) {
  if (!riskInfo?.hasRisk) return;
  const parts = [];
  if (riskInfo.hasMil) parts.push(`Militair: ${riskInfo.milNames.slice(0, 3).join(', ')}`);
  if (riskInfo.hasAir) parts.push(`Vliegveld: ${riskInfo.airNames.slice(0, 3).join(', ')}`);
  $('results')?.querySelectorAll('.drone-tile').forEach(tile => {
    tile.classList.remove('green', 'orange'); tile.classList.add('red');
    const st = tile.querySelector('.tile-status'); if (st) st.textContent = '🔴 MOGELIJK NIET TOEGESTAAN';
    const rs = tile.querySelector('.tile-reason');
    if (rs && !rs.dataset.zoneRiskAppended) { rs.dataset.zoneRiskAppended = '1'; rs.textContent = `${rs.textContent} ⚠️ ${parts.join(' · ')}. GoDrone/NOTAM is leidend.`.trim(); }
  });
}

function renderZonesMap(lat, lon, radiusMeters, relevantAreas, infraResult) {
  const wrap = $('zonesMapWrap'); if (!wrap || !window.L) return;
  const card = $('zonesMapCard'); wrap.hidden = false; if (card) card.hidden = false;
  if (!zonesMapInstance) {
    zonesMapInstance = L.map('zonesMap').setView([lat, lon], 13);
    window.zonesMapInstance = zonesMapInstance;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, crossOrigin: 'anonymous', attribution: '&copy; OpenStreetMap contributors' }).addTo(zonesMapInstance);
    zonesLayerGroup = L.layerGroup().addTo(zonesMapInstance);
  }
  zonesLayerGroup.clearLayers();
  const circle = L.circle([lat, lon], { radius: Number(radiusMeters) || 1000, color: '#1876dc', weight: 2, fillOpacity: 0.08 }).addTo(zonesLayerGroup).bindPopup(`Zoekcirkel: ${Number(radiusMeters) || 1000} m`);
  L.marker([lat, lon]).addTo(zonesLayerGroup).bindPopup('Gekozen vliegplek');
  (infraResult?.highways || []).slice(0, 120).forEach(w => { if (Array.isArray(w.geometry) && w.geometry.length > 1) L.polyline(w.geometry.map(p => [p.lat, p.lon]), { color: '#00bcd4', weight: 4 }).addTo(zonesLayerGroup); });
  (infraResult?.railways || []).slice(0, 120).forEach(w => { if (Array.isArray(w.geometry) && w.geometry.length > 1) L.polyline(w.geometry.map(p => [p.lat, p.lon]), { color: '#8e24aa', weight: 3 }).addTo(zonesLayerGroup); });
  if (typeof window.refreshRfCoverage === 'function') window.refreshRfCoverage();
  setTimeout(() => { zonesMapInstance.invalidateSize(); zonesMapInstance.fitBounds(circle.getBounds(), { padding: [16, 16] }); }, 100);
}
window.renderZonesMap = renderZonesMap;

function renderInfraWarning(result) {
  const box = $('infraWarning'); if (!box) return;
  if (!result) { box.hidden = true; return; }
  box.hidden = false;
  box.className = (!result.error && !result.highways.length && !result.railways.length) ? 'infra-box ok' : 'infra-box';
  box.innerHTML = result.error ? `<strong>⚠️ Infrastructuur:</strong> ${escapeHtml(result.error)}` : `<strong>ℹ️ Infrastructuur:</strong> ${result.highways.length} wegsegment(en), ${result.railways.length} spoorsegment(en).`;
}
function renderNotamStatus(lat, lon, whenVal) {
  const box = $('notamBox'); if (!box) return;
  box.hidden = false;
  box.innerHTML = `<strong>📡 NOTAMs:</strong> ${escapeHtml(whenVal || '')} op <code>${lat.toFixed(4)}, ${lon.toFixed(4)}</code> via <a href="https://map.godrone.nl/" target="_blank" rel="noopener">GoDrone</a>.`;
}

function formatHHMM(d) { return (d instanceof Date && !Number.isNaN(d.getTime())) ? d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '--:--'; }
async function fetchDaylightWindow(lat, lon, whenStr) {
  const chosen = whenStr ? new Date(whenStr) : new Date();
  const baseDate = Number.isNaN(chosen.getTime()) ? new Date() : chosen;
  const isoDate = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset&timezone=auto&start_date=${isoDate}&end_date=${isoDate}`, { cache: 'no-store' });
    const d = await r.json();
    const sr = d?.daily?.sunrise?.[0], ss = d?.daily?.sunset?.[0];
    if (sr && ss) {
      const sunrise = new Date(sr), sunset = new Date(ss);
      const earliest = new Date(sunrise.getTime() - 15 * 60000), latest = new Date(sunset.getTime() + 15 * 60000);
      return { earliest, latest, inWindow: baseDate >= earliest && baseDate <= latest };
    }
  } catch (_) {}
  return null;
}
function renderDaylightBox(info) {
  const box = $('daylightBox'); if (!box) return;
  if (!info) { box.hidden = true; return; }
  box.hidden = false;
  box.className = info.inWindow ? 'daylight-box ok' : 'daylight-box night';
  box.innerHTML = `<strong>${info.inWindow ? '☀️ Binnen daglichtvenster' : '🌙 Buiten daglichtvenster'}</strong> ${formatHHMM(info.earliest)} – ${formatHHMM(info.latest)}`;
}

async function fetchAndRenderWeather4h(lat, lon, whenValue) {
  const strip = $('weatherStrip'), hint = $('weatherHint'), omHint = $('openMeteoHint');
  if (!strip) return;
  try {
    const targetIso = whenValue || new Date().toISOString().slice(0, 16);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,cloud_cover,wind_speed_10m,wind_speed_80m,wind_speed_120m&wind_speed_unit=ms&timezone=Europe%2FAmsterdam&forecast_days=2`;
    const data = await (await fetch(url)).json();
    const h = data?.hourly; if (!h?.time) return;
    let idx = h.time.findIndex(t => t >= targetIso.slice(0, 13)); if (idx < 0) idx = 0;
    const slice = [];
    for (let i = idx; i < Math.min(idx + 4, h.time.length); i++) {
      slice.push({ time: h.time[i].slice(11, 16), temp: h.temperature_2m[i], wind10: h.wind_speed_10m[i], wind80: h.wind_speed_80m[i], wind120: h.wind_speed_120m[i], precip: h.precipitation[i], clouds: h.cloud_cover[i] });
    }
    window.__lastWeatherSlice = slice;
    strip.innerHTML = slice.map(item => `<div class="weather-tile"><div class="wt-top"><span class="wt-hour">${item.time}</span><span class="wt-temp">${Number(item.temp).toFixed(1)}°C</span></div><div class="wt-wind-stack"><span>10m: ${Number(item.wind10).toFixed(1)} m/s</span><span>80m: ${Number(item.wind80).toFixed(1)} m/s</span><span>120m: ${Number(item.wind120).toFixed(1)} m/s</span></div><span class="wt-row">🌧️ ${Number(item.precip).toFixed(1)} mm · ☁️ ${item.clouds}%</span></div>`).join('');
    strip.hidden = false;
    if (hint) { hint.hidden = false; hint.onclick = () => { $('buienradarIframe').src = `https://gadgets.buienradar.nl/gadget/zoommap/?lat=${lat}&lng=${lon}&overname=2&zoom=12&size=3&voor=1`; $('buienradarModal').hidden = false; }; }
    if (omHint) {
      omHint.hidden = false;
      omHint.onclick = () => {
        const wrap = $('openMeteoTableWrap');
        if (wrap) {
          wrap.innerHTML = `<table class="specs-table"><tr><th>Tijd</th><th>Temp</th><th>10m</th><th>80m</th><th>120m</th><th>Neerslag / Bewolking</th></tr>${slice.map(i => `<tr><td><strong>${i.time}</strong></td><td>${Number(i.temp).toFixed(1)}°C</td><td>${Number(i.wind10).toFixed(1)} m/s</td><td>${Number(i.wind80).toFixed(1)} m/s</td><td>${Number(i.wind120).toFixed(1)} m/s</td><td>${Number(i.precip).toFixed(1)} mm · ${i.clouds}%</td></tr>`).join('')}</table>`;
        }
        $('openMeteoModal').hidden = false;
      };
    }
  } catch (_) {}
}

$('resetFormBtn')?.addEventListener('click', () => {
  if ($('disclaimerAccept')) $('disclaimerAccept').checked = false;
  if ($('addressInput')) $('addressInput').value = '';
  if ($('height')) $('height').value = '';
  if ($('radius')) $('radius').value = '1000';
  ['whenDate', 'whenHour', 'whenMin'].forEach(id => { if ($(id)) delete $(id).dataset.userEdited; });
  setCurrentDateTimeFields(true); requestGpsLocation(false); reset();
});

$('check').onclick = async () => {
  const lat = +$('lat').value, lon = +$('lon').value, h = +$('height').value;
  const heightEl = $('height'), discEl = $('disclaimerAccept'), discWrap = $('disclaimerCheckWrap');
  if (discEl && !discEl.checked) { discWrap?.classList.add('input-error'); $('status').textContent = 'Vink eerst eigen verantwoordelijkheid aan.'; return; }
  discWrap?.classList.remove('input-error');
  if (!heightEl.value || !(h > 0)) { heightEl.classList.add('input-error'); $('status').textContent = 'Vul eerst een vlieghoogte in.'; return; }
  heightEl.classList.remove('input-error');
  if (!document.querySelectorAll('.drone-select-cb:checked').length) { $('status').textContent = 'Selecteer eerst minimaal 1 drone.'; return; }
  clearDroneSelectErrors();
  $('check').disabled = true; $('status').textContent = 'Officiële kaartgegevens worden opgehaald…';
  try {
    const sets = await Promise.allSettled(layers.map(([id, label]) => fetchLayer(id, label, lat, lon)));
    const found = sets.flatMap(x => x.status === 'fulfilled' ? x.value : []);
    const radiusVal = Number($('radius')?.value) || 1000;
    const infraResult = await checkInfrastructure(lat, lon, radiusVal).catch(err => ({ error: err.message }));
    renderInfraWarning(infraResult);
    renderNotamStatus(lat, lon, $('when')?.value);
    const n2kRes = await (typeof window.checkNatura2000 === 'function' ? window.checkNatura2000(lat, lon, radiusVal) : Promise.resolve(null));
    if (typeof window.renderNatura2000 === 'function') window.renderNatura2000(n2kRes);
    const relevant = found.filter(x => assess(x.p, h).status === 'relevant');
    renderZonesMap(lat, lon, radiusVal, relevant, infraResult);
    renderDaylightBox(await fetchDaylightWindow(lat, lon, $('when')?.value));
    fetchAndRenderWeather4h(lat, lon, $('when')?.value);
    renderDroneTiles(relevant.length ? { state: 'orange', icon: '🟠', labelText: 'CHECK ZONE / NOTAM', reason: `${relevant.length} gebied(en) kunnen je vlucht raken.` } : { state: 'green', icon: '🟢', labelText: 'GEEN BEKENDE OVERLAP', reason: 'Geen directe overlap in opgehaalde lagen.' });
    applyZoneRisksToDroneCards(evaluateExternalZoneRisks(lat, lon, radiusVal));
    $('status').textContent = 'Controle afgerond.';
    if (typeof window.refreshRfCoverage === 'function') await window.refreshRfCoverage();
  } catch (e) { $('status').textContent = 'Controle mislukt: ' + e.message; }
  finally { $('check').disabled = false; }
};

document.addEventListener('click', e => {
  const t = e.target instanceof Element ? e.target : null; if (!t) return;
  if (t.closest('#disclaimerBtn')) { const m = $('disclaimerModal'); if (m) { m.hidden = false; m.style.display = 'flex'; } }
  else if (t.closest('#closeDisclaimerModalBtn') || t.id === 'disclaimerModal') { const m = $('disclaimerModal'); if (m) { m.hidden = true; m.style.display = 'none'; } }
  else if (t.closest('#acceptDisclaimerModalBtn')) { const cb = $('disclaimerAccept'); if (cb) { cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); } const m = $('disclaimerModal'); if (m) { m.hidden = true; m.style.display = 'none'; } }
  else if (t.closest('#closeBuienradarBtn') || t.id === 'buienradarModal') { $('buienradarModal').hidden = true; $('buienradarIframe').src = 'about:blank'; }
  else if (t.closest('#closeOpenMeteoBtn') || t.id === 'openMeteoModal') { $('openMeteoModal').hidden = true; }
  else if (t.closest('#godroneLink') || t.closest('#aeretLink')) {
    const lat = Number($('lat')?.value), lon = Number($('lon')?.value), isG = Boolean(t.closest('#godroneLink'));
    const url = isG && Number.isFinite(lat) ? `https://map.godrone.nl/#loc=${lat.toFixed(6)},${lon.toFixed(6)},13` : (isG ? 'https://map.godrone.nl/' : 'https://aeret.kaartviewer.nl/?@dpf_basic');
    $('extMapModalTitle').textContent = isG ? 'GoDrone' : 'Aeret'; $('extMapFrame').src = url; $('extOpenNewTab').href = url; $('extMapModal').hidden = false;
  } else if (t.closest('#extCloseModalBtn') || t.id === 'extMapModal') { $('extMapFrame').src = 'about:blank'; $('extMapModal').hidden = true; }
});

(function attachRfIntegration() {
  let rfCatalog = null;
  async function loadRfCatalog() {
    if (rfCatalog) return rfCatalog;
    try { const r = await fetch('rf-catalog.json', { cache: 'no-store' }); if (r.ok) rfCatalog = await r.json(); } catch (_) {}
    return rfCatalog || { defaultRingRadiusM: 1500, profiles: { '2.4ghz-ce': { label: '2.4 GHz (CE)', freqMhz: 2450, txDbm: 20, rxSensitivityDbm: -95 }, '5.8ghz-ce': { label: '5.8 GHz (CE)', freqMhz: 5785, txDbm: 14, rxSensitivityDbm: -90 }, 'o4-hybrid': { label: 'OcuSync / Video (indicatief)', freqMhz: 5180, txDbm: 20, rxSensitivityDbm: -94 } } };
  }

  window.refreshRfCoverage = async function refreshRfCoverage() {
    const toggle = $('rfToggle'), summaryEl = $('rfSummary'), panel = $('rfPanel');
    const lat = Number($('lat')?.value), lon = Number($('lon')?.value);
    const rxHeightM = Number($('height')?.value) || 80, txHeightM = Number($('rfTxHeight')?.value) || 1.5;
    const profileKey = $('rfProfile')?.value || '2.4ghz-ce', radiusM = Number($('rfRadius')?.value) || 1500;
    const searchRadiusM = Number($('radius')?.value) || 1000;

    panel?.classList.remove('rf-low', 'rf-mid');
    if (!toggle?.checked || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      window.__lastRfResult = null;
      if (summaryEl) summaryEl.textContent = 'Uitgeschakeld — zet aan om RF-ring, zichtlijn en rapportwaarde mee te nemen.';
      return;
    }
    const catalog = await loadRfCatalog();
    const result = window.DroneCheckRF?.evaluateRfLink
      ? await window.DroneCheckRF.evaluateRfLink({ txLat: lat, txLon: lon, rxLat: lat, rxLon: lon, txHeightM, rxHeightM, profileKey, radiusM }, catalog)
      : null;
    window.__lastRfResult = result;

    const isLow = Boolean(result && (Number(result.marginDb) < 5 || /kritiek/i.test(String(result.status || ''))));
    const isMid = Boolean(result && !isLow && Number(result.marginDb) < 18);
    if (isLow) panel?.classList.add('rf-low');
    else if (isMid) panel?.classList.add('rf-mid');

    if (summaryEl && result) {
      const diff = radiusM - searchRadiusM;
      const cmp = diff > 0 ? `RF > zoekcirkel (+${diff} m)` : diff < 0 ? `RF < zoekcirkel (${diff} m)` : 'RF = zoekcirkel';
      summaryEl.innerHTML = `${isLow ? '<strong style="color:#b91c1c;">⛔ RF TE LAAG VOOR DIT BEREIK · </strong>' : ''}<strong>${escapeHtml(result.status)}</strong> · ${escapeHtml(result.profileLabel)} · ${cmp} · FSPL ${result.fsplDb} dB · Marge ${result.marginDb} dB`;
    }
  };

  function bindPageNavigation() {
    const pageFlight = $('pageFlight'), pageDrones = $('pageDrones');
    if (!pageFlight || !pageDrones) return;
    $('btnGoDrones')?.addEventListener('click', () => { pageFlight.hidden = true; pageDrones.hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' }); });
    $('btnBackFlight')?.addEventListener('click', () => { pageDrones.hidden = true; pageFlight.hidden = false; window.scrollTo({ top: 0, behavior: 'smooth' }); if (window.zonesMapInstance?.invalidateSize) setTimeout(() => window.zonesMapInstance.invalidateSize(), 150); });
  }
  document.addEventListener('DOMContentLoaded', () => {
    setCurrentDateTimeFields(false); bindPageNavigation(); loadRfCatalog();
    ['rfToggle', 'rfProfile', 'rfTxHeight', 'rfRadius', 'lat', 'lon', 'height', 'radius'].forEach(id => $(id)?.addEventListener('change', () => window.refreshRfCoverage()));
  });
})();

/* === Natura 2000 (PDOK + OSM) & Paarse/Rode RF-ring op zonesMapInstance === */
(function attachNatura2000AndRfOverlays() {
  const PDOK_N2K_WFS = 'https://service.pdok.nl/rvo/natura2000/wfs/v1_0?service=WFS&version=2.0.0&request=GetFeature&typeName=natura2000:natura2000&outputFormat=application/json&srsName=EPSG:4326';
  let rfOverlayLayer = null, n2kOverlayLayer = null, lastSearchCircleBounds = null;

  function safeMap() {
    const m = window.zonesMapInstance;
    return (m && typeof m.addLayer === 'function' && window.L) ? m : null;
  }
  function toLatLngRing(coords) {
    return Array.isArray(coords) ? coords.filter(p => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1])).map(p => [Number(p[1]), Number(p[0])]) : [];
  }
  function geometryToLatLngPolygons(geom) {
    if (!geom?.type || !geom?.coordinates) return [];
    const polys = [];
    const pushRings = rings => { const clean = (rings || []).map(toLatLngRing).filter(r => r.length >= 3); if (clean.length) polys.push(clean); };
    if (geom.type === 'Polygon') pushRings(geom.coordinates);
    else if (geom.type === 'MultiPolygon') geom.coordinates.forEach(pushRings);
    return polys;
  }

  async function fetchPdokNatura2000(lat, lon, radiusMeters) {
    const degLat = (Number(radiusMeters) || 1000) / 111320;
    const degLon = degLat / Math.max(0.25, Math.cos((lat * Math.PI) / 180));
    const bbox = `${(lon - degLon).toFixed(6)},${(lat - degLat).toFixed(6)},${(lon + degLon).toFixed(6)},${(lat + degLat).toFixed(6)},urn:ogc:def:crs:EPSG:4326`;
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 4500);
    try {
      const r = await fetch(`${PDOK_N2K_WFS}&bbox=${encodeURIComponent(bbox)}&count=25`, { signal: ctrl.signal, cache: 'no-store' });
      if (!r.ok) return [];
      const fc = await r.json();
      return (fc?.features || []).map(f => ({ name: f?.properties?.naam || f?.properties?.gebiedsnaam || 'Natura 2000 (PDOK)', source: 'PDOK', polygons: geometryToLatLngPolygons(f?.geometry) }));
    } catch (_) { return []; } finally { clearTimeout(timer); }
  }

  async function fetchOsmNatura2000(lat, lon, radiusMeters) {
    const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 10000);
    const query = `[out:json][timeout:14];(relation["boundary"="protected_area"](around:${r},${lat},${lon});way["boundary"="protected_area"](around:${r},${lat},${lon});way["landuse"="military"](around:${r},${lat},${lon}););out tags center geom;`;
    const resp = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(query), cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const els = (await resp.json())?.elements || [];
    window.__lastMilFeatures = els.filter(e => e.tags?.landuse === 'military').map(e => ({ name: e.tags.name || 'Militair terrein', center: e.center || null, geometry: e.geometry || null }));
    const areas = els.filter(e => e.tags?.boundary === 'protected_area' || /natura/i.test(e.tags?.name || '')).map(e => {
      const ring = Array.isArray(e.geometry) ? e.geometry.filter(p => Number.isFinite(p?.lat) && Number.isFinite(p?.lon)).map(p => [p.lat, p.lon]) : [];
      return { name: e.tags?.name || 'Beschermd gebied (OSM)', source: 'OSM', polygons: ring.length >= 3 ? [[ring]] : [], center: e.center || null };
    });
    return { areas, names: [...new Set(els.map(e => e.tags?.name).filter(Boolean))] };
  }

  window.checkNatura2000 = async function checkNatura2000Enhanced(lat, lon, radiusMeters) {
    const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 10000);
    try {
      const [pdokRes, osmRes] = await Promise.all([fetchPdokNatura2000(lat, lon, r), fetchOsmNatura2000(lat, lon, r).catch(() => ({ areas: [], names: [] }))]);
      const areas = [...pdokRes, ...(osmRes.areas || [])];
      const names = [...new Set([...pdokRes.map(a => a.name).filter(Boolean), ...(osmRes.names || [])])];
      const res = { radius: r, names, areas, pdokCount: pdokRes.length, overlapsCircle: areas.length > 0 || names.length > 0 };
      window.__lastN2kResult = res; drawNatura2000Overlay(res); return res;
    } catch (err) {
      const fallback = { error: err.message, radius: r, names: [], areas: [], overlapsCircle: false };
      window.__lastN2kResult = fallback; return fallback;
    }
  };

  function drawNatura2000Overlay(n2kRes) {
    const mapObj = safeMap(); if (!mapObj) return;
    if (n2kOverlayLayer) { try { mapObj.removeLayer(n2kOverlayLayer); } catch (_) {} n2kOverlayLayer = null; }
    if (!n2kRes?.areas?.length) return;
    n2kOverlayLayer = L.layerGroup().addTo(mapObj);
    for (const area of n2kRes.areas) {
      if (area.polygons?.length) {
        area.polygons.forEach(rings => L.polygon(rings, { color: '#1b5e20', weight: 2.5, fillColor: '#2e7d32', fillOpacity: 0.25 }).bindPopup(`🌿 Natura 2000: ${escapeHtml(area.name)}`).addTo(n2kOverlayLayer));
      } else if (area.center && Number.isFinite(area.center.lat) && Number.isFinite(area.center.lon)) {
        L.circle([area.center.lat, area.center.lon], { radius: 350, color: '#1b5e20', weight: 2, dashArray: '4,4', fillColor: '#2e7d32', fillOpacity: 0.18 }).bindPopup(`🌿 Natura 2000: ${escapeHtml(area.name)}`).addTo(n2kOverlayLayer);
      }
    }
  }

  window.renderNatura2000 = function renderNatura2000Enhanced(res) {
    const box = $('n2kBox'); if (!box) return;
    if (!res) { box.hidden = true; return; }
    box.hidden = false;
    if (res.error && !res.names?.length) { box.className = 'n2k-box warn'; box.innerHTML = `<strong>🌿 Natura 2000:</strong> niet beschikbaar (${escapeHtml(res.error)}).`; return; }
    const hasHit = Boolean(res.overlapsCircle || res.names?.length);
    box.className = hasHit ? 'n2k-box warn' : 'n2k-box';
    box.innerHTML = hasHit ? `<strong>⚠️ Natura 2000 binnen zoekcirkel (${res.radius} m)</strong> ${escapeHtml((res.names || []).slice(0, 6).join(', '))}` : `<strong>🌿 Natura 2000:</strong> geen gebieden gevonden binnen ${res.radius} m.`;
  };

  function drawRfRingAndCompare(lat, lon, rfRadiusM, searchRadiusM, rfResult) {
    const mapObj = safeMap(); if (!mapObj) return;
    if (rfOverlayLayer) { try { mapObj.removeLayer(rfOverlayLayer); } catch (_) {} rfOverlayLayer = null; }
    if (!$('rfToggle')?.checked || !Number.isFinite(lat) || !Number.isFinite(lon)) return;
    const rRf = Math.max(100, Number(rfRadiusM) || 1500);
    const isLow = Boolean(rfResult && (Number(rfResult.marginDb) < 5 || /kritiek/i.test(String(rfResult.status || ''))));
    const strokeColor = isLow ? '#dc2626' : '#7c3aed';
    const fillColor = isLow ? '#ef4444' : '#8b5cf6';

    rfOverlayLayer = L.layerGroup().addTo(mapObj);
    const circle = L.circle([lat, lon], { radius: rRf, color: strokeColor, weight: 3.5, dashArray: '8,6', fillColor, fillOpacity: 0.08 })
      .bindPopup(`📡 RF-ring: ${rRf} m${rfResult ? ` · Marge ${rfResult.marginDb} dB (${rfResult.status})` : ''}`)
      .addTo(rfOverlayLayer);
    circle.bindTooltip(`${isLow ? '⛔ ' : ''}RF ${rRf} m`, { permanent: false, direction: 'top' });

    const bounds = circle.getBounds();
    if (lastSearchCircleBounds) bounds.extend(lastSearchCircleBounds);
    setTimeout(() => { mapObj.invalidateSize(); mapObj.fitBounds(bounds, { padding: [18, 18] }); }, 120);
  }

  const origRenderZonesMap = window.renderZonesMap;
  window.renderZonesMap = function patchedRenderZonesMap(lat, lon, radiusMeters, relevantAreas, infraResult) {
    origRenderZonesMap(lat, lon, radiusMeters, relevantAreas, infraResult);
    if (window.L && Number.isFinite(lat) && Number.isFinite(lon)) {
      const deg = (Number(radiusMeters) || 1000) / 111320;
      lastSearchCircleBounds = L.latLngBounds([lat - deg, lon - deg], [lat + deg, lon + deg]);
    }
    if (window.__lastN2kResult) drawNatura2000Overlay(window.__lastN2kResult);
    if ($('rfToggle')?.checked) drawRfRingAndCompare(lat, lon, Number($('rfRadius')?.value) || 1500, radiusMeters, window.__lastRfResult);
  };

  const origRefreshRf = window.refreshRfCoverage;
  window.refreshRfCoverage = async function patchedRefreshRfCoverage() {
    await origRefreshRf();
    const lat = Number($('lat')?.value), lon = Number($('lon')?.value);
    if ($('rfToggle')?.checked && Number.isFinite(lat) && Number.isFinite(lon)) {
      drawRfRingAndCompare(lat, lon, Number($('rfRadius')?.value) || 1500, Number($('radius')?.value) || 1000, window.__lastRfResult);
    } else if (rfOverlayLayer) {
      try { safeMap()?.removeLayer(rfOverlayLayer); } catch (_) {}
      rfOverlayLayer = null;
    }
  };
})();

async function exportFlightToPdfA4() {
  const jsPdfLib = window.jspdf?.jsPDF;
  if (!jsPdfLib) {
    alert('jsPDF niet geladen.');
    return;
  }

  const pdf = new jsPdfLib({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const contentW = pageW - margin * 2;
  let y = 9;

  const latVal = $('lat')?.value || '';
  const lonVal = $('lon')?.value || '';
  const heightVal = $('height')?.value || '-';
  const radiusVal = $('radius')?.value || '1000';
  const radiusKm = (Number(radiusVal) / 1000).toFixed(radiusVal % 1000 === 0 ? 0 : 1);
  const whenDate = $('whenDate')?.value || '';
  const whenHour = $('whenHour')?.value || '';
  const whenMin = $('whenMin')?.value || '';
  const whenStr = `${whenDate} ${whenHour}:${whenMin}`.trim();
  const addrStr = $('addressText')?.textContent?.trim() || '';
  const statusStr = $('status')?.textContent?.trim() || '';

  // 1. Blauwe headerbalk
  pdf.setFillColor(18, 103, 189);
  pdf.rect(margin, y, contentW, 14, 'F');
  pdf.setTextColor(255, 255, 255);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(13);
  pdf.text('DroneCheck NL v2.1.10', margin + 3, y + 6);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8.5);
  pdf.text('In één oogopslag: vliegen of niet? · Powered by Ed Schipper fotografie & Aerials', margin + 3, y + 11.5);
  pdf.text(`Rapport: ${new Date().toLocaleString('nl-NL')}`, pageW - margin - 3, y + 6, { align: 'right' });
  y += 17;

  pdf.setTextColor(24, 52, 76);

  // 2. RDW & Certificaten strook
  const rdwTxt = $('rdwDisplay')?.textContent?.trim() || 'Niet ingesteld';
  const certSummary = (Array.isArray(certs) ? certs : [])
    .filter(c => c.expiry || c.dataUrl)
    .slice(0, 4)
    .map(c => `${c.title}${c.expiry ? ' (' + formatDateNL(c.expiry) + ')' : ''}`)
    .join(' · ') || 'Geen certificaten ingevuld';
  pdf.setFillColor(243, 248, 253);
  pdf.setDrawColor(207, 224, 240);
  pdf.rect(margin, y, contentW, 11, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8);
  pdf.text(`RDW: ${rdwTxt}`, margin + 2, y + 4.5);
  pdf.setFont('helvetica', 'normal');
  pdf.text(pdf.splitTextToSize(`Certificaten: ${certSummary}`, contentW - 4)[0] || '', margin + 2, y + 9.2);
  y += 13.5;

  // 3. Vluchtgegevens + RF-ontvangst (2 kolommen op 1 A4)
  const colGap = 3;
  const colW = (contentW - colGap) / 2;

  pdf.setFillColor(248, 250, 252);
  pdf.setDrawColor(189, 202, 216);
  pdf.rect(margin, y, colW, 24, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.text('Mijn vlucht', margin + 2, y + 4.5);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.6);
  const flightLines = pdf.splitTextToSize(
    `GPS: ${latVal}, ${lonVal} · Hoogte: ${heightVal} m · Straal: ${radiusKm} km\nTijd: ${whenStr || '-'}\nAdres: ${addrStr || '-'}\nStatus: ${statusStr}`,
    colW - 4
  );
  pdf.text(flightLines.slice(0, 5), margin + 2, y + 9);

  const rf = window.__lastRfResult;
  const rfLow = Boolean(rf && (Number(rf.marginDb) < 5 || /kritiek/i.test(String(rf.status || ''))));
  pdf.setFillColor(rfLow ? 254 : 245, rfLow ? 242 : 243, rfLow ? 242 : 255);
  pdf.setDrawColor(rfLow ? 220 : 124, rfLow ? 38 : 58, rfLow ? 38 : 237);
  pdf.rect(margin + colW + colGap, y, colW, 24, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor(rfLow ? 185 : 91, rfLow ? 28 : 33, rfLow ? 28 : 182);
  pdf.text(rfLow ? 'RF-ontvangst (TE LAAG / KRITIEK)' : 'RF-ontvangst & zichtlijn (indicatief)', margin + colW + colGap + 2, y + 4.5);
  pdf.setTextColor(24, 52, 76);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.6);
  const rfText = rf
    ? `Profiel: ${rf.profileLabel} (${rf.freqMhz} MHz)\nZender: ${$('rfTxHeight')?.value || 1.5} m · Ring: ${rf.radiusM} m\nFSPL: ${rf.fsplDb} dB · Marge: ${rf.marginDb} dB\nStatus: ${rf.status}`
    : 'RF-controle uitgeschakeld bij export.';
  pdf.text(pdf.splitTextToSize(rfText, colW - 4).slice(0, 5), margin + colW + colGap + 2, y + 9);
  y += 26.5;

  // 4. Kaart-snapshot
  const mapEl = $('zonesMapWrap')?.hidden === false ? $('zonesMap') : $('map');
  if (mapEl && typeof window.html2canvas === 'function') {
    try {
      const canvas = await window.html2canvas(mapEl, { useCORS: true, logging: false, scale: 1.2 });
      const imgData = canvas.toDataURL('image/jpeg', 0.82);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(8.5);
      pdf.text('Kaartweergave probleemgebieden & RF-ring', margin, y + 3.5);
      pdf.addImage(imgData, 'JPEG', margin, y + 5, contentW, 56);
      y += 63.5;
    } catch (_) {}
  }

  // 5. Weerstrook (4 blokken) + Daglicht
  const weatherSlice = Array.isArray(window.__lastWeatherSlice) ? window.__lastWeatherSlice.slice(0, 4) : [];
  if (weatherSlice.length) {
    const wGap = 2;
    const wCol = (contentW - wGap * (weatherSlice.length - 1)) / weatherSlice.length;
    weatherSlice.forEach((item, i) => {
      const x = margin + i * (wCol + wGap);
      pdf.setFillColor(244, 248, 252);
      pdf.setDrawColor(213, 227, 242);
      pdf.rect(x, y, wCol, 15.5, 'FD');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.text(`${item.time}   ${Number(item.temp).toFixed(1)}°C`, x + 1.5, y + 4);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.8);
      pdf.text(`10m:${Number(item.wind10).toFixed(1)} 80m:${Number(item.wind80).toFixed(1)} 120m:${Number(item.wind120).toFixed(1)} m/s`, x + 1.5, y + 8.8);
      pdf.text(`${Number(item.precip).toFixed(1)} mm · ${item.clouds}% bew.`, x + 1.5, y + 13.3);
    });
    y += 18;
  }

  const dlText = $('daylightBox')?.textContent?.trim();
  if (dlText && !$('daylightBox')?.hidden) {
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7.5);
    pdf.text(pdf.splitTextToSize(dlText, contentW).slice(0, 2), margin, y + 3);
    y += 8.5;
  }

  // 6. Drones (compact raster)
  const tiles = [...document.querySelectorAll('#results .drone-tile')];
  if (tiles.length) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.text('Mijn drones (vliegstatus)', margin, y + 3);
    y += 4.5;
    const dCols = 3;
    const dGap = 2.2;
    const dW = (contentW - dGap * (dCols - 1)) / dCols;
    tiles.slice(0, 6).forEach((tile, idx) => {
      const r = Math.floor(idx / dCols), c = idx % dCols;
      const x = margin + c * (dW + dGap), ty = y + r * 16.5;
      const checked = tile.querySelector('.drone-select-cb')?.checked ? '[x]' : '[ ]';
      const name = tile.querySelector('.drone-name')?.textContent?.trim() || '';
      const status = tile.querySelector('.tile-status')?.textContent?.trim() || '';
      const isRed = tile.classList.contains('red');
      pdf.setFillColor(isRed ? 254 : 248, isRed ? 242 : 250, isRed ? 242 : 252);
      pdf.setDrawColor(isRed ? 220 : 215, isRed ? 38 : 224, isRed ? 38 : 232);
      pdf.rect(x, ty, dW, 14.8, 'FD');
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.2);
      pdf.text(`${checked} ${name}`, x + 1.5, ty + 4.5);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(6.6);
      pdf.text(pdf.splitTextToSize(status, dW - 3).slice(0, 2), x + 1.5, ty + 9.2);
    });
    y += Math.ceil(Math.min(tiles.length, 6) / dCols) * 16.5 + 1;
  }

  // 7. Waarschuwingen: Infra, NOTAMs & Natura 2000
  const notes = [
    $('infraWarning')?.textContent?.trim(),
    $('notamBox')?.textContent?.trim(),
    $('n2kBox')?.textContent?.trim()
  ].filter(Boolean);
  if (notes.length) {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.2);
    pdf.text('Waarschuwingen, NOTAMs & Natura 2000', margin, y + 3);
    y += 4.5;
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.8);
    const noteLines = pdf.splitTextToSize(notes.join(' | '), contentW).slice(0, 7);
    pdf.text(noteLines, margin, y + 2.5);
    y += noteLines.length * 2.9 + 2;
  }

  // 8. Juridische disclaimer onderaan (binnen 1 A4)
  const footerY = Math.min(pageH - 19, Math.max(y, pageH - 22));
  pdf.setDrawColor(203, 213, 225);
  pdf.line(margin, footerY - 2, pageW - margin, footerY - 2);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(7.2);
  pdf.text('Geen aansprakelijkheid & eigen verantwoordelijkheid', margin, footerY + 1.5);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(6.3);
  const disc = 'DroneCheck NL is uitsluitend een hulpmiddel ter oriëntatie ("as is") en geeft geen vliegvrijgave. De piloot/exploitant blijft zelf verantwoordelijk voor NOTAMs (GoDrone, Aeret, LVNL eAIP), CTR/UAS-zones, Natura 2000, VLOS, alle juiste papieren (RDW, certificaten, ontheffingen), privacy en verzekering.';
  pdf.text(pdf.splitTextToSize(disc, contentW).slice(0, 4), margin, footerY + 5.2);

  const filename = `dronecheck-nl-vlucht-v2.1.10-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.pdf`;
  pdf.save(filename);
  if ($('status')) $('status').textContent = `PDF opgeslagen: ${filename}`;
}
document.addEventListener('DOMContentLoaded', () => { $('savePdfBtn')?.addEventListener('click', exportFlightToPdfA4); });

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js?v=77').catch(() => {});
