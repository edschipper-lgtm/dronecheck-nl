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
  'DJI Mavic 4 Pro': {
    klasse: 'C2',
    gewicht: 'ca. 1.063 g (MTOM 1.085 g)',
    vliegtijd: 'Max. 51 minuten (45 min zweeftijd)',
    camera: 'Triple camera: 100 MP 4/3 CMOS Hasselblad (28 mm, f/2.0-f/11), 48 MP 1/1.3" Tele (70 mm), 50 MP 1/1.5" Tele (168 mm)',
    video: 'Tot 6K/60fps & 4K/120fps (10-bit H.265)',
    snelheid: 'Max. 25 m/s (Sport), windbestendig tot 12 m/s',
    transmissie: 'O4+ (tot 15 km CE)'
  },
  'DJI Avata 360': {
    klasse: 'C1',
    gewicht: 'ca. 455 g',
    vliegtijd: 'Max. ca. 22 min zweeftijd',
    camera: 'Dual 1/1.1" CMOS 360°-sensors (64 MP per sensor, 30/120 MP 360°-foto)',
    video: '360° tot 8K/60fps, 6K/60fps & 4K/100fps',
    snelheid: 'Max. 18 m/s (Sport)',
    transmissie: 'O4+ (Wi-Fi 6 download tot 100 MB/s)'
  },
  'DJI Mini 5 Pro': {
    klasse: 'C0',
    gewicht: 'ca. 249,9 g (standaard accu)',
    vliegtijd: 'Max. 36 min (31 min zweeftijd)',
    camera: '1" CMOS, 50 MP (24 mm eq., f/1.8)',
    video: 'Tot 4K/120fps (10-bit D-Log M / HLG)',
    snelheid: 'Max. 18 m/s, windbestendig tot 12 m/s',
    transmissie: 'O4+ (Wi-Fi 6 tot 100 MB/s)'
  },
  'DJI Neo 2': {
    klasse: 'C0',
    gewicht: 'ca. 151 g',
    vliegtijd: 'Max. ca. 19 minuten',
    camera: 'Compacte gestabiliseerde camera-drone (C0)',
    video: 'Gestabiliseerde video voor recreatief / vlogging gebruik',
    snelheid: 'Compacte palm-launch drone',
    transmissie: 'O4 / Wi-Fi bediening'
  },
  'DJI Neo': {
    klasse: 'C0',
    gewicht: 'ca. 135 g',
    vliegtijd: 'Max. ca. 18 minuten',
    camera: 'Ultralichte palm-launch camera-drone (C0)',
    video: 'Gestabiliseerde video voor snelle opnames',
    snelheid: 'Lichtgewicht voor dichtbij gebruik',
    transmissie: 'Wi-Fi / O4 bediening'
  }
};

function openDroneSpecsModal(drone) {
  const modal = $('droneSpecsModal');
  if (!modal || !drone) return;
  const img = droneImageFor(drone.name);
  const specs = DRONE_SPECS[drone.name] || null;
  $('droneSpecsTitle').textContent = drone.name;
  $('droneSpecsImg').src = img;
  $('droneSpecsImg').alt = drone.name;

  if (specs) {
    $('droneSpecsBody').innerHTML = `<table class="specs-table">
      <tr><th>EU C-klasse</th><td>${escapeHtml(drone.cls || specs.klasse)}</td></tr>
      <tr><th>Gewicht</th><td>${escapeHtml(drone.weight ? drone.weight + ' g' : specs.gewicht)}</td></tr>
      <tr><th>Vliegtijd</th><td>${escapeHtml(specs.vliegtijd)}</td></tr>
      <tr><th>Camera</th><td>${escapeHtml(specs.camera)}</td></tr>
      <tr><th>Video</th><td>${escapeHtml(specs.video)}</td></tr>
      <tr><th>Snelheid / wind</th><td>${escapeHtml(specs.snelheid)}</td></tr>
      <tr><th>Transmissie</th><td>${escapeHtml(specs.transmissie)}</td></tr>
    </table>`;
  } else {
    $('droneSpecsBody').innerHTML = `<table class="specs-table">
      <tr><th>EU C-klasse</th><td>${escapeHtml(drone.cls || 'Onbekend')}</td></tr>
      <tr><th>Gewicht</th><td>${escapeHtml(drone.weight ? drone.weight + ' g' : 'Niet opgegeven')}</td></tr>
      <tr><th>Details</th><td>Geen uitgebreide specificaties opgeslagen voor dit model.</td></tr>
    </table>`;
  }
  modal.hidden = false;
}

$('closeDroneSpecsModal')?.addEventListener('click', () => { $('droneSpecsModal').hidden = true; });
$('droneSpecsModal')?.addEventListener('click', e => { if (e.target === $('droneSpecsModal')) $('droneSpecsModal').hidden = true; });

function formatDateNL(val) {
  if (!val) return '';
  const s = String(val).trim();
  const m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (m) {
    const dd = m[3].padStart(2, '0');
    const mm = m[2].padStart(2, '0');
    return `${dd}-${mm}-${m[1]}`;
  }
  return s;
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
  if (!rdwNumber) {
    $('rdwDisplay').textContent = 'Niet ingesteld (nummer en einddatum verplicht)';
  } else {
    $('rdwDisplay').textContent = rdwExpiry
      ? `${rdwNumber} · Geldig tot ${formatDateNL(rdwExpiry)}`
      : `${rdwNumber} · ⚠️ Einddatum ontbreekt`;
  }
}
renderRdw();

const rdwModal = $('rdwModal');
$('editRdwBtn').onclick = () => {
  $('rdwInput').value = rdwNumber;
  $('rdwExpiryInput').value = rdwExpiry;
  rdwModal.hidden = false;
};
$('cancelRdwBtn').onclick = () => { rdwModal.hidden = true; };
rdwModal.addEventListener('click', e => { if (e.target === rdwModal) rdwModal.hidden = true; });
$('saveRdwBtn').onclick = () => {
  const num = $('rdwInput').value.trim();
  const exp = $('rdwExpiryInput').value.trim();
  if (!num || !exp) {
    alert('Vul zowel het RDW exploitantnummer als de einddatum in.');
    return;
  }
  rdwNumber = num;
  rdwExpiry = exp;
  localStorage.setItem('dronecheck_rdw', rdwNumber);
  localStorage.setItem('dronecheck_rdw_expiry', rdwExpiry);
  renderRdw();
  rdwModal.hidden = true;
};

const DB_NAME = 'DroneCheckCertsDB';
const STORE_NAME = 'certs';

const DEFAULT_CERTS = [
  { id: 'a1a3', title: 'A1/A3 Certificaat', note: 'Open categorie', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'a2', title: 'A2 Certificaat', note: 'Open categorie', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'zelftraining', title: 'Verklaring zelftraining', note: 'EASA OPEN A2 · Praktische zelftraining', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'praktijk_a2', title: 'Praktijkzelf-training EASA OPEN A2', note: 'EASA OPEN A2 · Praktijkverklaring', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'specific', title: 'Specific Categorie / PDRA / STS', note: 'Overig certificaat', fileName: '', dataUrl: '', updatedAt: '' },
  { id: 'other', title: 'Overig certificaat / ontheffing', note: 'Bijv. EASA / LVNL / verzekering', fileName: '', dataUrl: '', updatedAt: '' }
];

let certs = [];
let dbPromise = null;

function openCertsDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

async function loadCerts() {
  try {
    const db = await openCertsDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const items = await new Promise((resolve, reject) => {
      const r = store.getAll();
      r.onsuccess = () => resolve(r.result || []);
      r.onerror = () => reject(r.error);
    });
    if (!items.length) {
      certs = DEFAULT_CERTS.map(c => ({ ...c }));
      await saveAllDefaultCerts();
    } else {
      certs = items;
      for (const extra of DEFAULT_CERTS) {
        if (!certs.some(x => x.id === extra.id)) {
          certs.push({ ...extra });
          await putCert(extra);
        }
      }
    }
  } catch {
    certs = DEFAULT_CERTS.map(c => ({ ...c }));
  }
  renderCerts();
}

async function saveAllDefaultCerts() {
  try {
    const db = await openCertsDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    for (const c of certs) store.put(c);
  } catch {}
}

async function putCert(cert) {
  try {
    const db = await openCertsDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(cert);
  } catch {}
}

let activeCertEditId = null;
const certEditModal = $('certEditModal');
const pdfModal = $('pdfModal');

function openCertEdit(id) {
  const c = certs.find(x => x.id === id);
  if (!c) return;
  activeCertEditId = id;
  $('certEditTitle').textContent = '📄 Certificaat wijzigen';
  $('certNameInput').value = c.title || '';
  $('certNoteInput').value = c.note || '';
  $('certExpiryInput').value = c.expiry || '';
  $('certFileInput').value = '';
  const isExempt = id === 'zelftraining' || id === 'praktijk_a2';
  const expLabel = $('certExpiryInput')?.closest('label');
  if (expLabel && expLabel.childNodes[0]) {
    expLabel.childNodes[0].textContent = isExempt
      ? 'Einddatum / geldig tot (optioneel voor zelftraining) '
      : 'Einddatum / geldig tot (verplicht) ';
  }
  certEditModal.hidden = false;
}

$('cancelCertEditBtn').onclick = () => { certEditModal.hidden = true; };
certEditModal.addEventListener('click', e => { if (e.target === certEditModal) certEditModal.hidden = true; });

async function extractCertInfoFromPdf(file) {
  if (!file || !window.pdfjsLib) return null;
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    let text = '';
    const pages = Math.min(pdf.numPages, 3);
    for (let i = 1; i <= pages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text += ' ' + content.items.map(it => it.str).join(' ');
    }
    const clean = text.replace(/\s+/g, ' ').trim();

    let category = '';
    if (/A1\s*\/\s*A3|A1\/A3/i.test(clean)) category = 'Open categorie A1/A3';
    if (/\bA2\b/i.test(clean)) category = category ? 'Open categorie A1/A2/A3' : 'Open categorie A2';
    if (/\bSTS[-\s]?0?[12]\b|\bPDRA\b|SPECIFIC/i.test(clean)) category = 'Specific categorie (STS/PDRA)';

    let expiry = '';
    const labelMatch = clean.match(/(?:geldig tot|valid until|expir(?:y|es|ation)|vervaldatum)[^0-9]{0,20}(\d{1,2}[-\/.]\d{1,2}[-\/.]\d{4}|\d{4}[-\/.]\d{1,2}[-\/.]\d{1,2})/i);
    if (labelMatch) {
      expiry = labelMatch[1];
    } else {
      const dates = clean.match(/\b(\d{1,2}[-\/.]\d{1,2}[-\/.]20\d{2}|20\d{2}[-\/.]\d{1,2}[-\/.]\d{1,2})\b/g);
      if (dates && dates.length) expiry = dates[dates.length - 1];
    }

    return { category, expiry };
  } catch {
    return null;
  }
}

$('certFileInput')?.addEventListener('change', async () => {
  const file = $('certFileInput').files?.[0];
  if (!file) return;
  const fname = file.name.toLowerCase();
  let fallbackCat = '';
  if (fname.includes('a1') || fname.includes('a3')) fallbackCat = 'Open categorie A1/A3';
  if (fname.includes('a2')) fallbackCat = fallbackCat ? 'Open categorie A1/A2/A3' : 'Open categorie A2';
  if (fname.includes('zelftraining')) fallbackCat = 'EASA OPEN A2 · Verklaring zelftraining';
  if (fname.includes('praktijk')) fallbackCat = 'EASA OPEN A2 · Praktijkzelf-training';

  const info = await extractCertInfoFromPdf(file);
  const cat = (info && info.category) || fallbackCat;
  const exp = (info && info.expiry) || '';
  const parts = [];
  if (cat) parts.push(cat);
  if (exp) parts.push('Geldig tot: ' + exp);
  if (!parts.length) parts.push('Geen tekstlaag in PDF (vul categorie/datum handmatig in)');
  $('certNoteInput').value = parts.join(' · ');
  if (cat && (!$('certNameInput').value.trim() || $('certNameInput').value.trim() === 'Nieuw certificaat')) {
    $('certNameInput').value = cat;
  }
});

$('saveCertEditBtn').onclick = async () => {
  const c = certs.find(x => x.id === activeCertEditId);
  if (!c) return;
  const isTrainingExempt = c.id === 'zelftraining' || c.id === 'praktijk_a2';
  const exp = $('certExpiryInput').value.trim();
  if (!exp && !isTrainingExempt) {
    alert('Vul de verplichte einddatum / geldig tot in voor dit certificaat.');
    $('certExpiryInput').focus();
    return;
  }
  c.title = $('certNameInput').value.trim() || c.title;
  c.note = $('certNoteInput').value.trim();
  c.expiry = exp;
  const file = $('certFileInput').files?.[0];
  if (file) {
    c.fileName = file.name;
    c.dataUrl = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    c.updatedAt = new Date().toLocaleDateString('nl-NL');
  }
  await putCert(c);
  renderCerts();
  certEditModal.hidden = true;
};

function openPdfViewer(cert) {
  if (!cert || !cert.dataUrl) return;
  $('pdfTitle').textContent = '📄 ' + (cert.title || 'Certificaat');
  $('pdfFrame').src = cert.dataUrl;
  $('pdfDownloadLink').href = cert.dataUrl;
  $('pdfDownloadLink').download = cert.fileName || (cert.title + '.pdf');
  pdfModal.hidden = false;
}

$('closePdfModal').onclick = () => {
  pdfModal.hidden = true;
  $('pdfFrame').src = '';
};
pdfModal.addEventListener('click', e => {
  if (e.target === pdfModal) {
    pdfModal.hidden = true;
    $('pdfFrame').src = '';
  }
});

function renderCerts() {
  const grid = $('certsGrid');
  if (!grid) return;
  const sortedCerts = [...certs].sort((a, b) => Number(Boolean(b.dataUrl)) - Number(Boolean(a.dataUrl)));
  const cardsHtml = sortedCerts.map(c => {
    const hasPdf = Boolean(c.dataUrl);
    return `<div class="cert-card">
      <div class="cert-card-top">
        <div class="cert-title">${escapeHtml(c.title)}</div>
        <div class="cert-meta">${escapeHtml(c.note || 'Geen opmerking')}</div>
        <div class="cert-meta">${c.expiry ? '📅 Geldig tot: <strong>' + escapeHtml(formatDateNL(c.expiry)) + '</strong>' : ((c.id === 'zelftraining' || c.id === 'praktijk_a2') ? 'ℹ️ Geen einddatum vereist' : '⚠️ Einddatum verplicht')}</div>
        <div class="cert-meta">${hasPdf ? '✅ PDF: ' + escapeHtml(c.fileName || 'bestand.pdf') : '⚠️ Nog geen PDF geüpload'}</div>
      </div>
      <div class="cert-actions">
        ${hasPdf ? `<button type="button" data-cert-view="${escapeHtml(c.id)}">👁️ Bekijken</button>` : ''}
        <button type="button" class="secondary" data-cert-edit="${escapeHtml(c.id)}">✏️ Wijzigen / PDF</button>
      </div>
    </div>`;
  }).join('');

  const addCardHtml = `<div class="cert-card" style="justify-content:center;align-items:center;border-style:dashed;">
    <button type="button" id="addExtraCertBtn" class="secondary">➕ Extra certificaat toevoegen</button>
  </div>`;

  grid.innerHTML = cardsHtml + addCardHtml;

  grid.querySelectorAll('[data-cert-edit]').forEach(b => {
    b.onclick = () => openCertEdit(b.dataset.certEdit);
  });
  grid.querySelectorAll('[data-cert-view]').forEach(b => {
    b.onclick = () => {
      const c = certs.find(x => x.id === b.dataset.certView);
      openPdfViewer(c);
    };
  });
  $('addExtraCertBtn').onclick = async () => {
    const newCert = {
      id: 'cert_' + Date.now(),
      title: 'Nieuw certificaat',
      note: 'Vul type of geldigheid in',
      fileName: '',
      dataUrl: '',
      updatedAt: ''
    };
    certs.push(newCert);
    await putCert(newCert);
    renderCerts();
    openCertEdit(newCert.id);
  };
}

function renderOwnedDroneTiles() {
  const wrap = $('ownedDroneTiles');
  if (!wrap) return;
  if (!drones.length) {
    wrap.innerHTML = '<p class="muted">Geen drones in je bezit. Klik op "Toevoegen / verwijderen".</p>';
    return;
  }
  wrap.innerHTML = drones.map((d, i) => {
    const img = droneImageFor(d.name);
    return `<article class="drone-tile clickable" data-drone-idx="${i}" style="border-top-color:#1267bd;" title="Klik voor eigenschappen">
      <div class="drone-photo-wrap">
        <img class="drone-photo" src="${escapeHtml(img)}" alt="${escapeHtml(d.name)}">
      </div>
      <div class="drone-name">${escapeHtml(d.name)}</div>
      <div><span class="drone-class">${escapeHtml(d.cls || 'Onbekend')}</span>${(d.weight || DRONE_SPECS[d.name]?.gewicht) ? ` <small>· <strong>${escapeHtml(d.weight ? d.weight + ' g' : DRONE_SPECS[d.name].gewicht)}</strong></small>` : ''}</div>
    </article>`;
  }).join('');
  wrap.querySelectorAll('[data-drone-idx]').forEach(el => {
    el.onclick = () => openDroneSpecsModal(drones[Number(el.dataset.droneIdx)]);
  });
}

function renderManageList() {
  const list = $('manageList');
  if (!list) return;
  list.innerHTML = drones.map((d, i) => {
    const img = droneImageFor(d.name);
    return `<div class="modal-item">
      <div class="modal-item-info">
        <img src="${escapeHtml(img)}" alt="${escapeHtml(d.name)}">
        <div>
          <b>${escapeHtml(d.name)}</b><br>
          <small>Klasse ${escapeHtml(d.cls || 'Onbekend')}${d.weight ? ` · ${escapeHtml(d.weight)} g` : ''}</small>
        </div>
      </div>
      <button class="danger" type="button" data-remove="${i}">Verwijderen</button>
    </div>`;
  }).join('') || '<p class="muted">Geen drones in je lijst.</p>';

  list.querySelectorAll('[data-remove]').forEach(b => {
    b.onclick = () => {
      drones.splice(+b.dataset.remove, 1);
      saveDrones();
      renderManageList();
      renderOwnedDroneTiles();
      renderDroneTiles(null);
      reset();
    };
  });
}

const selectedDroneNames = new Set();

function clearDroneSelectErrors() {
  const res = $('results');
  const card = res ? res.closest('.card, section') : null;
  if (card) card.classList.remove('input-error');
  document.querySelectorAll('.drone-select-cb.input-error, .drone-select-wrap.input-error').forEach(el => {
    el.classList.remove('input-error');
  });
}

document.addEventListener('change', (e) => {
  const t = e.target;
  if (t && t.classList && t.classList.contains('drone-select-cb')) {
    const name = t.getAttribute('data-drone-name');
    if (name) {
      if (t.checked) selectedDroneNames.add(name);
      else selectedDroneNames.delete(name);
    }
    if (selectedDroneNames.size > 0) clearDroneSelectErrors();
  }
});

window.renderDroneTiles = renderDroneTiles;
function renderDroneTiles(evaluation = null) {
  const res = $('results');
  if (!res) return;
  if (!drones.length) {
    res.innerHTML = '<p class="muted">Voeg eerst een drone toe via "Mijn Drone\'s".</p>';
    return;
  }
  res.innerHTML = drones.map(d => {
    const img = droneImageFor(d.name);
    const state = evaluation ? evaluation.state : '';
    const dot = evaluation ? evaluation.icon : '⏳';
    const labelText = evaluation ? evaluation.labelText : 'NOG NIET GECONTROLEERD';
    const reason = evaluation ? evaluation.reason : 'Klik op "Controleer mijn drones" voor een check.';
    const isSelected = selectedDroneNames.has(d.name);
    return `<article class="drone-tile ${state}" data-drone-name="${escapeHtml(d.name)}">
      <label class="drone-select-wrap">
        <input type="checkbox" class="drone-select-cb" data-drone-name="${escapeHtml(d.name)}" ${isSelected ? 'checked' : ''}>
        <span>Selecteer voor check</span>
      </label>
      <div class="drone-photo-wrap">
        <img class="drone-photo" src="${escapeHtml(img)}" alt="${escapeHtml(d.name)}">
      </div>
      <div class="drone-name">${escapeHtml(d.name)}</div>
      <div><span class="drone-class">${escapeHtml(d.cls || 'Onbekend')}</span>${(d.weight || DRONE_SPECS[d.name]?.gewicht) ? ` <small>· <strong>${escapeHtml(d.weight ? d.weight + ' g' : DRONE_SPECS[d.name].gewicht)}</strong></small>` : ''}</div>
      <div class="tile-status">${dot} ${escapeHtml(labelText)}</div>
      <p class="tile-reason">${escapeHtml(reason)}</p>
    </article>`;
  }).join('');
}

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
  const lat = +$('lat').value;
  const lon = +$('lon').value;
  const el = $('addressText');
  if (!el) return;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    el.textContent = 'Ongeldige coördinaten';
    return;
  }
  el.textContent = 'Adres wordt opgehaald…';
  clearTimeout(addrTimer);
  addrTimer = setTimeout(async () => {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=nl`;
      const r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const data = await r.json();
      el.textContent = data.display_name || 'Adres niet gevonden voor dit punt.';
    } catch {
      el.textContent = 'Adres kon niet worden opgehaald.';
    }
  }, 300);
}

['lat', 'lon'].forEach(id => $(id).addEventListener('change', () => { reset(); updateAddress(); }));
['when', 'height'].forEach(id => $(id).addEventListener('change', () => { if (id === 'height' && Number($('height').value) > 0) $('height').classList.remove('input-error'); reset(); }));
$('height').addEventListener('input', () => { if (Number($('height').value) > 0) $('height').classList.remove('input-error'); });

function setCurrentDateTimeFields(force = false) {
  const iso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const [dPart, tPart] = iso.split('T');
  const [hh, mm] = (tPart || '12:00').split(':');
  const dEl = $('whenDate');
  const hEl = $('whenHour');
  const mEl = $('whenMin');
  const wEl = $('when');
  if (dEl && (force || !dEl.dataset.userEdited)) dEl.value = dPart;
  if (hEl && (force || !hEl.dataset.userEdited)) hEl.value = hh;
  if (mEl && (force || !mEl.dataset.userEdited)) mEl.value = mm;
  if (wEl) wEl.value = `${dEl?.value || dPart}T${hEl?.value || hh}:${mEl?.value || mm}`;
}

(function initSplitDateTime() {
  setCurrentDateTimeFields(true);
  const dEl = $('whenDate'), hEl = $('whenHour'), mEl = $('whenMin'), wEl = $('when');
  const syncWhen = () => {
    if (dEl && hEl && mEl && wEl && dEl.value) {
      wEl.value = `${dEl.value}T${hEl.value}:${mEl.value}`;
    }
  };
  ['change', 'input'].forEach(ev => {
    dEl?.addEventListener(ev, () => { dEl.dataset.userEdited = '1'; syncWhen(); });
    hEl?.addEventListener(ev, () => { hEl.dataset.userEdited = '1'; syncWhen(); });
    mEl?.addEventListener(ev, () => { mEl.dataset.userEdited = '1'; syncWhen(); });
  });
})();

function requestGpsLocation(silent = false) {
  if (!navigator.geolocation) {
    if (!silent) alert('GPS-locatie niet beschikbaar. Kies handmatig een locatie.');
    return;
  }
  navigator.geolocation.getCurrentPosition(p => {
    const lat = p.coords.latitude;
    const lon = p.coords.longitude;
    $('lat').value = lat.toFixed(6);
    $('lon').value = lon.toFixed(6);
    $('lat').dispatchEvent(new Event('input', { bubbles: true }));
    $('lon').dispatchEvent(new Event('input', { bubbles: true }));
    $('lat').dispatchEvent(new Event('change', { bubbles: true }));
    $('lon').dispatchEvent(new Event('change', { bubbles: true }));
    reset();
    updateAddress();
    if (typeof window.droneMapCenter === 'function') window.droneMapCenter(lat, lon);
    const fitBtn = $('fit') || Array.from(document.querySelectorAll('button')).find(b => /toon hele cirkel/i.test(b.textContent || ''));
    if (fitBtn) setTimeout(() => fitBtn.click(), 60);
  }, () => {
    if (!silent) alert('GPS-locatie niet beschikbaar. Kies handmatig een locatie.');
  }, { enableHighAccuracy: true, timeout: 8000 });
}

$('gps').onclick = () => requestGpsLocation(false);

const manageModal = $('manageModal');
$('openManageModal').onclick = () => { renderManageList(); manageModal.hidden = false; };
$('closeManageModal').onclick = () => { manageModal.hidden = true; };
manageModal.addEventListener('click', e => { if (e.target === manageModal) manageModal.hidden = true; });

$('presetModel').onchange = () => {
  const val = $('presetModel').value;
  if (!val) return;
  $('name').value = val;
  if (val.includes('Mavic 4')) { $('class').value = 'C2'; $('weight').value = 1063; }
  else if (val.includes('Avata 360')) { $('class').value = 'C1'; $('weight').value = 455; }
  else if (val.includes('Mini 5')) { $('class').value = 'C0'; $('weight').value = 249; }
  else if (val.includes('Neo 2')) { $('class').value = 'C0'; $('weight').value = 151; }
  else { $('class').value = 'C0'; $('weight').value = 135; }
};

$('add').onclick = () => {
  const n = $('name').value.trim();
  if (!n) return;
  const w = Number($('weight').value) || null;
  drones.push({ name: n, cls: $('class').value, weight: w });
  $('name').value = '';
  $('weight').value = '';
  $('presetModel').value = '';
  saveDrones();
  renderManageList();
  renderOwnedDroneTiles();
  renderDroneTiles(null);
  reset();
};

renderOwnedDroneTiles();
renderDroneTiles(null);
updateAddress();
requestGpsLocation(true);
loadCerts();

const service = 'https://services-eu1.arcgis.com/OtUwzhpKSdeXgRIB/ArcGIS/rest/services/Airspaces_data/FeatureServer';
const layers = [
  [7, 'Vliegveldverkeersgebied'],
  [15, 'Gecontroleerd vliegveldgebied'],
  [19, 'Verboden luchtvaartgebied'],
  [18, 'Beperkt luchtvaartgebied'],
  [17, 'Gevaarlijk luchtvaartgebied'],
  [3, 'Tijdelijk gereserveerd luchtruim'],
  [5, 'Tijdelijk beperkt luchtruim'],
  [13, 'Gecontroleerd luchtruim op hoogte'],
  [14, 'Naderingsgebied'],
  [1, 'Laagvlieggebied']
];

async function fetchLayer(id, label, lat, lon) {
  const q = new URLSearchParams({
    f: 'json',
    where: '1=1',
    geometry: JSON.stringify({ x: lon, y: lat, spatialReference: { wkid: 4326 } }),
    geometryType: 'esriGeometryPoint',
    inSR: '4326',
    spatialRel: 'esriSpatialRelIntersects',
    outFields: '*',
    returnGeometry: 'true',
    outSR: '4326'
  });
  const r = await fetch(`${service}/${id}/query?${q}`, { cache: 'no-store' });
  if (!r.ok) throw Error('HTTP ' + r.status);
  const d = await r.json();
  if (d.error) throw Error(d.error.message || 'Bronfout');
  return (d.features || []).map(f => ({ label, p: f.attributes || {}, geometry: f.geometry || null }));
}

function assess(p, h, terrain) {
  const v = p.LowerLimit;
  const u = String(p.LowerLimitUnit || '').toUpperCase();
  const r = String(p.LowerLimitReference || '').toUpperCase();
  if (r === 'SFC' || r === 'GND' || String(v).toUpperCase() === 'SFC' || (Number(v) === 0 && r === 'AGL')) {
    return { status: 'relevant', text: 'Begint vanaf de grond. Kan jouw vlucht raken.' };
  }
  const n = Number(v);
  if (v == null || v === '' || !Number.isFinite(n)) return { status: 'unknown', text: 'Ondergrens onvoldoende duidelijk.' };
  if (u === 'FL' || r === 'STD') return { status: 'higher', text: 'Hoge drukhoogtelaag (FL); lijkt ruim boven een dronevlucht te liggen.' };
  const m = u === 'FT' ? n * 0.3048 : u === 'M' ? n : null;
  if (m === null) return { status: 'unknown', text: 'Hoogte-eenheid onbekend.' };
  if (r === 'AGL') {
    return m > h + 20
      ? { status: 'higher', text: 'Ondergrens ligt boven je geplande vlieghoogte.' }
      : { status: 'relevant', text: 'Kan jouw geplande hoogte raken.' };
  }
  if (r === 'MSL') {
    if (!Number.isFinite(terrain)) return { status: 'unknown', text: 'Terreinhoogte ontbreekt.' };
    return m > terrain + h + 30
      ? { status: 'higher', text: 'Lijkt boven jouw vlucht te beginnen (incl. terreinhoogte).' }
      : { status: 'relevant', text: 'Kan jouw vlieghoogte raken of ligt dicht bij de grens.' };
  }
  return { status: 'unknown', text: 'Hoogtereferentie niet betrouwbaar vergelijkbaar.' };
}

async function searchAddress() {
  const q = $('addressInput')?.value.trim();
  if (!q) { alert('Vul eerst een adres in.'); return; }
  const el = $('addressText');
  if (el) el.textContent = 'Adres zoeken…';
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&countrycodes=nl&q=${encodeURIComponent(q)}`;
    const r = await fetch(url, { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const list = await r.json();
    if (!Array.isArray(list) || !list.length) {
      if (el) el.textContent = 'Adres niet gevonden.';
      return;
    }
    const item = list[0];
    const nLat = Number(item.lat), nLon = Number(item.lon);
    $('lat').value = nLat.toFixed(6);
    $('lon').value = nLon.toFixed(6);
    if (el) el.textContent = item.display_name || q;
    $('lat').dispatchEvent(new Event('change'));
    if (typeof window.droneMapCenter === 'function') window.droneMapCenter(nLat, nLon);
    reset();
  } catch {
    if (el) el.textContent = 'Kon adres niet opzoeken.';
  }
}
$('searchAddressBtn')?.addEventListener('click', searchAddress);
$('addressInput')?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); searchAddress(); } });

async function checkInfrastructure(lat, lon, radiusMeters) {
  const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 15000);
  const query = `[out:json][timeout:12];(
    way["highway"~"^(motorway|motorway_link|trunk|trunk_link)$"](around:${r},${lat},${lon});
    way["railway"="rail"](around:${r},${lat},${lon});
  );out tags geom;`;
  const resp = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    body: 'data=' + encodeURIComponent(query),
    cache: 'no-store'
  });
  if (!resp.ok) throw new Error('Overpass HTTP ' + resp.status);
  const data = await resp.json();
  const elements = Array.isArray(data.elements) ? data.elements : [];
  return {
    highways: elements.filter(e => e.tags && /^(motorway|motorway_link|trunk|trunk_link)$/.test(e.tags.highway || '')),
    railways: elements.filter(e => e.tags && e.tags.railway === 'rail'),
    radius: r
  };
}

let zonesMapInstance = null;
let zonesLayerGroup = null;

function distanceMeters(lat1, lon1, lat2, lon2) {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Infinity;
  const R = 6371000;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getFeatureCenter(feat) {
  if (feat?.center && Number.isFinite(feat.center.lat) && Number.isFinite(feat.center.lon)) return feat.center;
  if (Array.isArray(feat?.geometry) && feat.geometry.length) {
    let sumLat = 0, sumLon = 0, n = 0;
    for (const pt of feat.geometry) {
      if (pt && Number.isFinite(pt.lat) && Number.isFinite(pt.lon)) { sumLat += pt.lat; sumLon += pt.lon; n++; }
    }
    if (n > 0) return { lat: sumLat / n, lon: sumLon / n };
  }
  return null;
}

function featureIntersectsRadius(feat, lat, lon, r) {
  const c = getFeatureCenter(feat);
  if (c && distanceMeters(lat, lon, c.lat, c.lon) <= r) return true;
  if (Array.isArray(feat?.geometry) && feat.geometry.length) {
    for (const pt of feat.geometry) {
      if (pt && Number.isFinite(pt.lat) && Number.isFinite(pt.lon) && distanceMeters(lat, lon, pt.lat, pt.lon) <= r) return true;
    }
    return false;
  }
  return true;
}

function evaluateExternalZoneRisks(lat, lon, radiusMeters) {
  const r = Number(radiusMeters) || 1000;
  const milList = Array.isArray(window.__lastMilFeatures) ? window.__lastMilFeatures : [];
  const airList = Array.isArray(window.__lastAirportFeatures) ? window.__lastAirportFeatures : [];
  if (r <= 500) return { hasMil: false, hasAir: false, milNames: [], airNames: [], hasRisk: false };
  const milInRange = milList.filter(f => featureIntersectsRadius(f, lat, lon, r));
  const airNames = airList.filter(f => featureIntersectsRadius(f, lat, lon, r)).map(f => f.icao ? `${f.name} (${f.icao})` : f.name).filter(Boolean);
  if (distanceMeters(lat, lon, 52.2448, 6.0468) <= r + 5000 && !airNames.some(n => /teuge|ehte/i.test(n))) {
    airNames.push('ATZ Teuge (EHTE)');
  }
  const milNames = milInRange.map(f => f.name).filter(Boolean);
  return { hasMil: milInRange.length > 0, hasAir: airNames.length > 0, milNames, airNames, hasRisk: milInRange.length > 0 || airNames.length > 0 };
}

function applyZoneRisksToDroneCards(riskInfo) {
  const resultsEl = $('results');
  if (!resultsEl || !riskInfo || !riskInfo.hasRisk) return;
  const parts = [];
  if (riskInfo.hasMil) parts.push(`Militair gebied / schietterrein${riskInfo.milNames.length ? ': ' + riskInfo.milNames.slice(0, 3).join(', ') : ''}`);
  if (riskInfo.hasAir) parts.push(`Vliegveld / luchtvaartterrein${riskInfo.airNames.length ? ': ' + riskInfo.airNames.slice(0, 3).join(', ') : ''}`);
  const warningLine = `⚠️ ${parts.join(' · ')}. GoDrone/NOTAM is leidend.`;
  resultsEl.querySelectorAll('.drone-tile').forEach(tile => {
    tile.classList.remove('green', 'orange');
    tile.classList.add('red');
    const statusEl = tile.querySelector('.tile-status');
    if (statusEl) statusEl.textContent = '🔴 MOGELIJK NIET TOEGESTAAN';
    const reasonEl = tile.querySelector('.tile-reason');
    if (reasonEl && !reasonEl.dataset.zoneRiskAppended) {
      reasonEl.dataset.zoneRiskAppended = '1';
      reasonEl.textContent = `${reasonEl.textContent} ${warningLine}`.trim();
    }
  });
}

function renderZonesMap(lat, lon, radiusMeters, relevantAreas, infraResult) {
  const wrap = $('zonesMapWrap');
  if (!wrap || !window.L) return;
  const card = $('zonesMapCard');
  wrap.hidden = false;
  if (card) card.hidden = false;
  if (!zonesMapInstance) {
    zonesMapInstance = L.map('zonesMap').setView([lat, lon], 13);
    window.zonesMapInstance = zonesMapInstance;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, crossOrigin: 'anonymous', attribution: '&copy; OpenStreetMap contributors' }).addTo(zonesMapInstance);
    zonesLayerGroup = L.layerGroup().addTo(zonesMapInstance);
  }
  zonesLayerGroup.clearLayers();
  const circle = L.circle([lat, lon], { radius: Number(radiusMeters) || 1000, color: '#1876dc', weight: 2, fillOpacity: 0.08 })
    .addTo(zonesLayerGroup)
    .bindPopup(`Zoekcirkel: ${Number(radiusMeters) || 1000} m`);
  L.marker([lat, lon]).addTo(zonesLayerGroup).bindPopup('Gekozen vliegplek');
  (infraResult?.highways || []).slice(0, 120).forEach(w => {
    if (Array.isArray(w.geometry) && w.geometry.length > 1) {
      L.polyline(w.geometry.map(p => [p.lat, p.lon]), { color: '#00bcd4', weight: 4 }).addTo(zonesLayerGroup);
    }
  });
  (infraResult?.railways || []).slice(0, 120).forEach(w => {
    if (Array.isArray(w.geometry) && w.geometry.length > 1) {
      L.polyline(w.geometry.map(p => [p.lat, p.lon]), { color: '#8e24aa', weight: 3 }).addTo(zonesLayerGroup);
    }
  });
  updateExternalMapLinks();
  if (typeof window.refreshRfCoverage === 'function') window.refreshRfCoverage();
  setTimeout(() => {
    zonesMapInstance.invalidateSize();
    zonesMapInstance.fitBounds(circle.getBounds(), { padding: [16, 16] });
  }, 100);
}
window.renderZonesMap = renderZonesMap;

function renderInfraWarning(result) {
  const box = $('infraWarning');
  if (!box) return;
  if (!result) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  if (result.error) {
    box.className = 'infra-box';
    box.innerHTML = `<strong>⚠️ Rijkswegen &amp; treinspoor: controle niet beschikbaar</strong> (${escapeHtml(result.error)}).`;
    return;
  }
  const hasRoad = result.highways.length > 0, hasRail = result.railways.length > 0;
  box.className = (!hasRoad && !hasRail) ? 'infra-box ok' : 'infra-box';
  box.innerHTML = (!hasRoad && !hasRail)
    ? `<strong>✅ Rijkswegen &amp; treinspoor</strong> Geen autosnelwegen of spoorlijnen gevonden binnen de straal.`
    : `<strong>⚠️ Infrastructuur in GPS-cirkel</strong> ${hasRoad ? result.highways.length + ' wegsegment(en)' : ''} ${hasRail ? result.railways.length + ' spoorsegment(en)' : ''}.`;
}

function renderNotamStatus(lat, lon, whenVal) {
  const box = $('notamBox');
  if (!box) return;
  box.hidden = false;
  box.innerHTML = `<strong>📡 NOTAMs</strong> Controleer <code>${escapeHtml(whenVal || '')}</code> op <code>${lat.toFixed(4)}, ${lon.toFixed(4)}</code> via <a href="https://map.godrone.nl/" target="_blank" rel="noopener">GoDrone</a> of <a href="https://aeret.kaartviewer.nl/?@dpf_basic" target="_blank" rel="noopener">Aeret</a>.`;
}

async function checkNatura2000(lat, lon, radiusMeters) {
  const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 5000);
  try {
    const query = `[out:json][timeout:12];(relation["boundary"="protected_area"](around:${r},${lat},${lon});way["landuse"="military"](around:${r},${lat},${lon});way["aeroway"~"^(aerodrome|helipad)$"](around:${r},${lat},${lon}););out tags center geom;`;
    const resp = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: 'data=' + encodeURIComponent(query), cache: 'no-store' });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    const els = Array.isArray(data.elements) ? data.elements : [];
    window.__lastMilFeatures = els.filter(e => e.tags?.landuse === 'military').map(e => ({ name: e.tags.name || 'Militair terrein', center: e.center || null, geometry: e.geometry || null }));
    return { names: [...new Set(els.map(e => e.tags?.name).filter(Boolean))], radius: r };
  } catch (err) {
    return { error: err.message, radius: r };
  }
}

function renderNatura2000(res) {
  const box = $('n2kBox');
  if (!box) return;
  if (!res) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.className = res.names?.length ? 'n2k-box warn' : 'n2k-box';
  box.innerHTML = res.error
    ? `<strong>🌿 Natura 2000:</strong> niet beschikbaar (${escapeHtml(res.error)}).`
    : res.names.length
      ? `<strong>🌿 Natura 2000:</strong> ${escapeHtml(res.names.slice(0, 5).join(', '))}`
      : `<strong>🌿 Natura 2000:</strong> geen gebieden gevonden binnen de straal.`;
}

function formatHHMM(d) {
  return (d instanceof Date && !Number.isNaN(d.getTime())) ? d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' }) : '--:--';
}

async function fetchDaylightWindow(lat, lon, whenStr) {
  const chosen = whenStr ? new Date(whenStr) : new Date();
  const baseDate = Number.isNaN(chosen.getTime()) ? new Date() : chosen;
  const isoDate = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;
  try {
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset&timezone=auto&start_date=${isoDate}&end_date=${isoDate}`, { cache: 'no-store' });
    if (r.ok) {
      const d = await r.json();
      const sr = d?.daily?.sunrise?.[0], ss = d?.daily?.sunset?.[0];
      if (sr && ss) {
        const sunrise = new Date(sr), sunset = new Date(ss);
        const earliest = new Date(sunrise.getTime() - 15 * 60000);
        const latest = new Date(sunset.getTime() + 15 * 60000);
        return { chosen: baseDate, sunrise, sunset, earliest, latest, inWindow: baseDate >= earliest && baseDate <= latest };
      }
    }
  } catch (_) {}
  return null;
}

function renderDaylightBox(info) {
  const box = $('daylightBox');
  if (!box) return;
  if (!info) { box.hidden = true; return; }
  box.hidden = false;
  box.className = info.inWindow ? 'daylight-box ok' : 'daylight-box night';
  box.innerHTML = `<strong>${info.inWindow ? '☀️ Binnen daglichtvenster' : '🌙 Buiten daglichtvenster'}</strong> ${formatHHMM(info.earliest)} – ${formatHHMM(info.latest)}`;
}

async function fetchAndRenderWeather4h(lat, lon, whenValue) {
  const strip = $('weatherStrip'), hint = $('weatherHint');
  if (!strip) return;
  try {
    const targetIso = whenValue || new Date().toISOString().slice(0, 16);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation,cloud_cover,wind_speed_10m,wind_speed_80m,wind_speed_120m&wind_speed_unit=ms&timezone=Europe%2FAmsterdam&forecast_days=2`;
    const r = await fetch(url);
    const data = await r.json();
    const h = data?.hourly;
    if (!h?.time) return;
    let idx = h.time.findIndex(t => t >= targetIso.slice(0, 13));
    if (idx < 0) idx = 0;
    const slice = [];
    for (let i = idx; i < Math.min(idx + 4, h.time.length); i++) {
      slice.push({ time: h.time[i].slice(11, 16), temp: h.temperature_2m[i], wind10: h.wind_speed_10m[i], wind80: h.wind_speed_80m[i], wind120: h.wind_speed_120m[i], precip: h.precipitation[i], clouds: h.cloud_cover[i] });
    }
    window.__lastWeatherSlice = slice;
    strip.innerHTML = slice.map(item => `<div class="weather-tile"><div class="wt-top"><span class="wt-hour">${item.time}</span><span class="wt-temp">${Number(item.temp).toFixed(1)}°C</span></div><div class="wt-wind-stack"><span>10m: ${Number(item.wind10).toFixed(1)} m/s</span><span>80m: ${Number(item.wind80).toFixed(1)} m/s</span><span>120m: ${Number(item.wind120).toFixed(1)} m/s</span></div><span class="wt-row">🌧️ ${Number(item.precip).toFixed(1)} mm · ☁️ ${item.clouds}%</span></div>`).join('');
    strip.hidden = false;
    if (hint) { hint.hidden = false; hint.onclick = () => { $('buienradarIframe').src = `https://gadgets.buienradar.nl/gadget/zoommap/?lat=${lat}&lng=${lon}&overname=2&zoom=12&size=3&voor=1`; $('buienradarModal').hidden = false; }; }
  } catch (_) {}
}

$('resetFormBtn')?.addEventListener('click', () => {
  const disc = $('disclaimerAccept'); if (disc) disc.checked = false;
  if ($('addressInput')) $('addressInput').value = '';
  if ($('height')) $('height').value = '';
  if ($('radius')) $('radius').value = '1000';
  ['whenDate', 'whenHour', 'whenMin'].forEach(id => { if ($(id)) delete $(id).dataset.userEdited; });
  setCurrentDateTimeFields(true);
  requestGpsLocation(false);
  reset();
});

$('check').onclick = async () => {
  const lat = +$('lat').value, lon = +$('lon').value, h = +$('height').value;
  const heightEl = $('height'), discEl = $('disclaimerAccept'), discWrap = $('disclaimerCheckWrap');
  if (discEl && !discEl.checked) {
    discWrap?.classList.add('input-error');
    $('status').textContent = 'Vink eerst aan dat je zelf alles controleert en DroneCheck NL niet aansprakelijk is.';
    return;
  }
  discWrap?.classList.remove('input-error');
  if (!heightEl.value || !(h > 0)) {
    heightEl.classList.add('input-error');
    $('status').textContent = 'Vul eerst een verplichte vlieghoogte (m) in.';
    return;
  }
  heightEl.classList.remove('input-error');
  if (!document.querySelectorAll('.drone-select-cb:checked').length) {
    document.querySelectorAll('.drone-select-cb').forEach(cb => cb.classList.add('input-error'));
    $('status').textContent = 'Selecteer eerst minimaal 1 drone bij "Mijn drones (vliegstatus)".';
    return;
  }
  clearDroneSelectErrors();
  $('check').disabled = true;
  $('status').textContent = 'Officiële kaartgegevens worden opgehaald…';
  try {
    const sets = await Promise.allSettled(layers.map(([id, label]) => fetchLayer(id, label, lat, lon)));
    const found = sets.flatMap(x => x.status === 'fulfilled' ? x.value : []);
    const radiusVal = Number($('radius')?.value) || 1000;
    const infraResult = await checkInfrastructure(lat, lon, radiusVal).catch(err => ({ error: err.message }));
    renderInfraWarning(infraResult);
    renderNotamStatus(lat, lon, $('when')?.value);
    const n2kRes = await checkNatura2000(lat, lon, radiusVal);
    renderNatura2000(n2kRes);
    const relevant = found.map(x => ({ ...x, assessment: assess(x.p, h, null) })).filter(x => x.assessment.status === 'relevant');
    renderZonesMap(lat, lon, radiusVal, relevant, infraResult);
    const daylightInfo = await fetchDaylightWindow(lat, lon, $('when')?.value);
    renderDaylightBox(daylightInfo);
    fetchAndRenderWeather4h(lat, lon, $('when')?.value);
    const evaluation = relevant.length
      ? { state: 'orange', icon: '🟠', labelText: 'CHECK ZONE / NOTAM', reason: `${relevant.length} gebied(en) kunnen je vlucht raken.` }
      : { state: 'green', icon: '🟢', labelText: 'GEEN BEKENDE OVERLAP', reason: 'Geen directe overlap in opgehaalde lagen.' };
    renderDroneTiles(evaluation);
    const extRisk = evaluateExternalZoneRisks(lat, lon, radiusVal);
    if (extRisk.hasRisk) applyZoneRisksToDroneCards(extRisk);
    $('status').textContent = 'Controle afgerond.';
    if (typeof window.refreshRfCoverage === 'function') await window.refreshRfCoverage();
  } catch (e) {
    $('status').textContent = 'Controle mislukt: ' + e.message;
  } finally {
    $('check').disabled = false;
  }
};

function getExternalMapUrls() {
  const lat = Number($('lat')?.value), lon = Number($('lon')?.value);
  const valid = Number.isFinite(lat) && Number.isFinite(lon);
  return { valid, latStr: valid ? lat.toFixed(6) : '', lonStr: valid ? lon.toFixed(6) : '', godrone: valid ? `https://map.godrone.nl/#loc=${lat.toFixed(6)},${lon.toFixed(6)},13` : 'https://map.godrone.nl/', aeret: 'https://aeret.kaartviewer.nl/?@dpf_basic' };
}
function updateExternalMapLinks() {}

document.addEventListener('click', e => {
  const t = e.target instanceof Element ? e.target : null;
  if (!t) return;
  if (t.closest('#disclaimerBtn')) {
    const m = $('disclaimerModal'); if (m) { m.hidden = false; m.removeAttribute('hidden'); m.style.display = 'flex'; }
  } else if (t.closest('#closeDisclaimerModalBtn') || t.id === 'disclaimerModal') {
    const m = $('disclaimerModal'); if (m) { m.hidden = true; m.setAttribute('hidden', ''); m.style.display = 'none'; }
  } else if (t.closest('#acceptDisclaimerModalBtn')) {
    const cb = $('disclaimerAccept'); if (cb) { cb.checked = true; cb.dispatchEvent(new Event('change', { bubbles: true })); }
    $('disclaimerCheckWrap')?.classList.remove('input-error');
    const m = $('disclaimerModal'); if (m) { m.hidden = true; m.setAttribute('hidden', ''); m.style.display = 'none'; }
  } else if (t.closest('#closeBuienradarBtn') || t.id === 'buienradarModal') {
    const m = $('buienradarModal'); if (m) m.hidden = true;
    if ($('buienradarIframe')) $('buienradarIframe').src = 'about:blank';
  } else if (t.closest('#closeOpenMeteoBtn') || t.id === 'openMeteoModal') {
    const m = $('openMeteoModal'); if (m) m.hidden = true;
  } else if (t.closest('#godroneLink') || t.closest('#aeretLink')) {
    const u = getExternalMapUrls();
    const isG = Boolean(t.closest('#godroneLink'));
    if ($('extMapModalTitle')) $('extMapModalTitle').textContent = isG ? 'GoDrone' : 'Aeret';
    if ($('extMapFrame')) $('extMapFrame').src = isG ? u.godrone : u.aeret;
    if ($('extOpenNewTab')) $('extOpenNewTab').href = isG ? u.godrone : u.aeret;
    if ($('extMapModal')) $('extMapModal').hidden = false;
  } else if (t.closest('#extCloseModalBtn') || t.id === 'extMapModal') {
    if ($('extMapFrame')) $('extMapFrame').src = 'about:blank';
    if ($('extMapModal')) $('extMapModal').hidden = true;
  }
});

(function attachRfIntegration() {
  let rfCatalog = null;
  let rfRingLayer = null;

  async function loadRfCatalog() {
    if (rfCatalog) return rfCatalog;
    try {
      const r = await fetch('rf-catalog.json', { cache: 'no-store' });
      if (r.ok) rfCatalog = await r.json();
    } catch (_) {}
    if (!rfCatalog) {
      rfCatalog = {
        defaultRingRadiusM: 1500,
        profiles: {
          '2.4ghz-ce': { label: '2.4 GHz (CE)', freqMhz: 2450, txDbm: 20, rxSensitivityDbm: -95 },
          '5.8ghz-ce': { label: '5.8 GHz (CE)', freqMhz: 5785, txDbm: 14, rxSensitivityDbm: -90 },
          'o4-hybrid': { label: 'OcuSync / Video (indicatief)', freqMhz: 5180, txDbm: 20, rxSensitivityDbm: -94 }
        }
      };
    }
    return rfCatalog;
  }

  function drawRfOverlayOnMap(lat, lon, radiusM) {
    const mapObj = window.zonesMapInstance || window.map;
    if (!mapObj || !window.L) return;
    if (rfRingLayer) {
      try { mapObj.removeLayer(rfRingLayer); } catch (_) {}
      rfRingLayer = null;
    }
    if (!document.getElementById('rfToggle')?.checked || !Number.isFinite(lat) || !Number.isFinite(lon)) return;
    rfRingLayer = L.circle([lat, lon], {
      radius: Math.max(100, Number(radiusM) || 1500),
      color: '#0284c7',
      weight: 2.5,
      dashArray: '8,6',
      fillColor: '#38bdf8',
      fillOpacity: 0.08
    }).addTo(mapObj).bindPopup('RF-bereikring (indicatief)');
  }

  window.refreshRfCoverage = async function refreshRfCoverage() {
    const toggle = $('rfToggle');
    const summaryEl = $('rfSummary');
    const lat = Number($('lat')?.value);
    const lon = Number($('lon')?.value);
    const rxHeightM = Number($('height')?.value) || 80;
    const txHeightM = Number($('rfTxHeight')?.value) || 1.5;
    const profileKey = $('rfProfile')?.value || '2.4ghz-ce';
    const radiusM = Number($('rfRadius')?.value) || 1500;

    if (!toggle?.checked || !Number.isFinite(lat) || !Number.isFinite(lon)) {
      window.__lastRfResult = null;
      window.DroneCheckRFState = { latest: null };
      drawRfOverlayOnMap(lat, lon, radiusM);
      if (summaryEl) summaryEl.textContent = 'Uitgeschakeld — zet aan om RF-ring, zichtlijn en rapportwaarde mee te nemen.';
      return;
    }

    const catalog = await loadRfCatalog();
    let result = null;
    if (window.DroneCheckRF && typeof window.DroneCheckRF.evaluateRfLink === 'function') {
      result = await window.DroneCheckRF.evaluateRfLink(
        { txLat: lat, txLon: lon, rxLat: lat, rxLon: lon, txHeightM, rxHeightM, profileKey, radiusM },
        catalog
      );
    }
    window.__lastRfResult = result;
    window.DroneCheckRFState = { latest: result };
    drawRfOverlayOnMap(lat, lon, radiusM);

    if (summaryEl && result) {
      summaryEl.innerHTML =
        `<strong>${escapeHtml(result.status)}</strong> · ${escapeHtml(result.profileLabel)} · Ring ${escapeHtml(result.radiusM)} m · ` +
        `FSPL ${escapeHtml(result.fsplDb)} dB · Marge ${escapeHtml(result.marginDb)} dB`;
    }
  };

  function bindPageNavigation() {
    const pageFlight = $('pageFlight'), pageDrones = $('pageDrones');
    const btnGoDrones = $('btnGoDrones'), btnBackFlight = $('btnBackFlight');
    if (!pageFlight || !pageDrones) return;
    const show = target => {
      const isDrones = target === 'drones';
      pageFlight.hidden = isDrones;
      pageDrones.hidden = !isDrones;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (!isDrones && window.map && typeof window.map.invalidateSize === 'function') {
        setTimeout(() => window.map.invalidateSize(), 150);
      }
    };
    btnGoDrones?.addEventListener('click', () => show('drones'));
    btnBackFlight?.addEventListener('click', () => show('flight'));
  }

  document.addEventListener('DOMContentLoaded', () => {
    setCurrentDateTimeFields(false);
    bindPageNavigation();
    loadRfCatalog();
    ['rfToggle', 'rfProfile', 'rfTxHeight', 'rfRadius', 'lat', 'lon', 'height'].forEach(id => {
      $(id)?.addEventListener('change', () => window.refreshRfCoverage());
    });
  });
})();

async function exportFlightToPdfA4() {
  const statusEl = $('status');
  const jsPdfLib = window.jspdf?.jsPDF;
  if (!jsPdfLib) {
    alert('PDF-bibliotheek (jsPDF) is nog niet geladen.');
    return;
  }
  const pdf = new jsPdfLib({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  let y = 14;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(15);
  pdf.text('DroneCheck NL — Vluchtrapport', 10, y);
  y += 8;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(`GPS: ${$('lat')?.value}, ${$('lon')?.value} · Hoogte: ${$('height')?.value || '-'} m · Straal: ${$('radius')?.value || '1000'} m`, 10, y);
  y += 6;
  pdf.text(`Status: ${statusEl?.textContent || ''}`, 10, y);
  y += 8;

  const rf = window.__lastRfResult;
  if (rf) {
    pdf.setFont('helvetica', 'bold');
    pdf.text('RF-ontvangst & zichtlijn (indicatief)', 10, y);
    y += 6;
    pdf.setFont('helvetica', 'normal');
    pdf.text(`${rf.profileLabel} (${rf.freqMhz} MHz) · Ring ${rf.radiusM} m · FSPL ${rf.fsplDb} dB · Marge ${rf.marginDb} dB · ${rf.status}`, 10, y);
    y += 8;
  }

  if (typeof window.renderReportHeaderV2110 === 'function') {
    try {
      window.renderReportHeaderV2110(pdf, { pageW, margin: 4, rdwNumber, rdwExpiry, certs, formatDateNL });
    } catch (_) {}
  }

  const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
  const filename = `dronecheck-nl-vlucht-v2.1.10-${stamp}.pdf`;
  pdf.save(filename);
  if (statusEl) statusEl.textContent = `PDF opgeslagen: ${filename}`;
}

document.addEventListener('DOMContentLoaded', () => {
  $('savePdfBtn')?.addEventListener('click', exportFlightToPdfA4);
});

/* === DroneCheck NL — Natura 2000 (PDOK + OSM) & RF-ring vs. zoekcirkel === */
(function attachNatura2000AndRfOverlays() {
  const PDOK_N2K_WFS =
    'https://service.pdok.nl/rvo/natura2000/wfs/v1_0' +
    '?service=WFS&version=2.0.0&request=GetFeature' +
    '&typeName=natura2000:natura2000' +
    '&outputFormat=application/json&srsName=EPSG:4326';

  let rfOverlayLayer = null;
  let n2kOverlayLayer = null;
  let lastSearchCircleBounds = null;

  function toLatLngRing(coords) {
    if (!Array.isArray(coords)) return [];
    return coords
      .filter(pt => Array.isArray(pt) && pt.length >= 2 && Number.isFinite(pt[0]) && Number.isFinite(pt[1]))
      .map(pt => [Number(pt[1]), Number(pt[0])]);
  }

  function geometryToLatLngPolygons(geom) {
    if (!geom || !geom.type || !geom.coordinates) return [];
    const polys = [];
    if (geom.type === 'Polygon') {
      const rings = geom.coordinates.map(toLatLngRing).filter(r => r.length >= 3);
      if (rings.length) polys.push(rings);
    } else if (geom.type === 'MultiPolygon') {
      for (const poly of geom.coordinates) {
        const rings = (poly || []).map(toLatLngRing).filter(r => r.length >= 3);
        if (rings.length) polys.push(rings);
      }
    }
    return polys;
  }

  async function fetchPdokNatura2000(lat, lon, radiusMeters) {
    const degLat = (Number(radiusMeters) || 1000) / 111320;
    const degLon = degLat / Math.max(0.25, Math.cos((lat * Math.PI) / 180));
    const bbox = `${(lon - degLon).toFixed(6)},${(lat - degLat).toFixed(6)},${(lon + degLon).toFixed(6)},${(lat + degLat).toFixed(6)},urn:ogc:def:crs:EPSG:4326`;
    const url = `${PDOK_N2K_WFS}&bbox=${encodeURIComponent(bbox)}&count=25`;

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 4500);
    try {
      const res = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      if (!res.ok) return [];
      const fc = await res.json();
      const feats = Array.isArray(fc?.features) ? fc.features : [];
      return feats.map(f => ({
        name: f?.properties?.naam || f?.properties?.gebiedsnaam || f?.properties?.name || 'Natura 2000 (PDOK)',
        source: 'PDOK',
        polygons: geometryToLatLngPolygons(f?.geometry)
      }));
    } catch (_) {
      return [];
    } finally {
      clearTimeout(timer);
    }
  }

  async function fetchOsmNatura2000(lat, lon, radiusMeters) {
    const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 10000);
    const query = `[out:json][timeout:14];(
      relation["boundary"="protected_area"](around:${r},${lat},${lon});
      way["boundary"="protected_area"](around:${r},${lat},${lon});
      way["landuse"="military"](around:${r},${lat},${lon});
      way["aeroway"~"^(aerodrome|helipad)$"](around:${r},${lat},${lon});
    );out tags center geom;`;

    const resp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: 'data=' + encodeURIComponent(query),
      cache: 'no-store'
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    const els = Array.isArray(data?.elements) ? data.elements : [];

    window.__lastMilFeatures = els
      .filter(e => e.tags?.landuse === 'military')
      .map(e => ({ name: e.tags.name || 'Militair terrein', center: e.center || null, geometry: e.geometry || null }));

    const areas = els
      .filter(e => e.tags?.boundary === 'protected_area' || /natura/i.test(e.tags?.name || ''))
      .map(e => {
        const ring = Array.isArray(e.geometry)
          ? e.geometry.filter(p => Number.isFinite(p?.lat) && Number.isFinite(p?.lon)).map(p => [p.lat, p.lon])
          : [];
        return {
          name: e.tags?.name || 'Beschermd gebied (OSM)',
          source: 'OSM',
          polygons: ring.length >= 3 ? [[ring]] : [],
          center: e.center || null
        };
      });

    const names = [...new Set(els.map(e => e.tags?.name).filter(Boolean))];
    return { areas, names };
  }

  window.checkNatura2000 = async function checkNatura2000Enhanced(lat, lon, radiusMeters) {
    const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 10000);
    try {
      const [pdokRes, osmRes] = await Promise.all([
        fetchPdokNatura2000(lat, lon, r),
        fetchOsmNatura2000(lat, lon, r).catch(() => ({ areas: [], names: [] }))
      ]);

      const combinedAreas = [...pdokRes, ...(osmRes.areas || [])];
      const names = [...new Set([
        ...pdokRes.map(a => a.name).filter(Boolean),
        ...(osmRes.names || [])
      ])];

      const res = {
        radius: r,
        names,
        areas: combinedAreas,
        pdokCount: pdokRes.length,
        overlapsCircle: combinedAreas.length > 0 || names.length > 0
      };
      window.__lastN2kResult = res;
      drawNatura2000Overlay(res);
      return res;
    } catch (err) {
      const fallback = { error: err.message, radius: r, names: [], areas: [], overlapsCircle: false };
      window.__lastN2kResult = fallback;
      return fallback;
    }
  };

  function drawNatura2000Overlay(n2kRes) {
    const mapObj = window.zonesMapInstance || window.map;
    if (!mapObj || !window.L) return;

    if (n2kOverlayLayer) {
      try { mapObj.removeLayer(n2kOverlayLayer); } catch (_) {}
      n2kOverlayLayer = null;
    }
    if (!n2kRes || !Array.isArray(n2kRes.areas) || !n2kRes.areas.length) return;

    n2kOverlayLayer = L.layerGroup().addTo(mapObj);
    let drawn = 0;

    for (const area of n2kRes.areas) {
      if (Array.isArray(area.polygons) && area.polygons.length) {
        for (const rings of area.polygons) {
          L.polygon(rings, {
            color: '#1b5e20',
            weight: 2.5,
            fillColor: '#2e7d32',
            fillOpacity: 0.25
          })
            .bindPopup(`🌿 Natura 2000 (${escapeHtml(area.source || 'GIS')}): ${escapeHtml(area.name || 'Beschermd gebied')}`)
            .addTo(n2kOverlayLayer);
          drawn++;
        }
      } else if (area.center && Number.isFinite(area.center.lat) && Number.isFinite(area.center.lon)) {
        L.circle([area.center.lat, area.center.lon], {
          radius: 350,
          color: '#1b5e20',
          weight: 2,
          dashArray: '4,4',
          fillColor: '#2e7d32',
          fillOpacity: 0.18
        })
          .bindPopup(`🌿 Natura 2000 (centrum/indicatief): ${escapeHtml(area.name || 'Beschermd gebied')}`)
          .addTo(n2kOverlayLayer);
        drawn++;
      }
    }

    if (drawn > 0 && typeof mapObj.invalidateSize === 'function') {
      setTimeout(() => mapObj.invalidateSize(), 80);
    }
  }

  window.renderNatura2000 = function renderNatura2000Enhanced(res) {
    const box = document.getElementById('n2kBox');
    if (!box) return;
    if (!res) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    if (res.error && !res.names?.length) {
      box.className = 'n2k-box warn';
      box.innerHTML = `<strong>🌿 Natura 2000:</strong> niet beschikbaar (${escapeHtml(res.error)}).`;
      return;
    }
    const hasHit = Boolean(res.overlapsCircle || (res.names && res.names.length));
    box.className = hasHit ? 'n2k-box warn' : 'n2k-box';
    const srcNote = res.pdokCount ? ` · PDOK-vlakken: ${res.pdokCount}` : ' · OSM/indicatief';
    box.innerHTML = hasHit
      ? `<strong>⚠️ Natura 2000 binnen zoekcirkel (${res.radius} m${srcNote})</strong> ${escapeHtml((res.names || []).slice(0, 6).join(', ') || 'Beschermd gebied gedetecteerd — controleer grenzen op kaart/GoDrone.')}`
      : `<strong>🌿 Natura 2000:</strong> geen gebieden gevonden binnen ${res.radius} m.`;
  };

  function drawRfRingAndCompare(lat, lon, rfRadiusM, searchRadiusM, rfResult) {
    const mapObj = window.zonesMapInstance || window.map;
    if (!mapObj || !window.L) return;

    if (rfOverlayLayer) {
      try { mapObj.removeLayer(rfOverlayLayer); } catch (_) {}
      rfOverlayLayer = null;
    }

    const enabled = Boolean(document.getElementById('rfToggle')?.checked);
    if (!enabled || !Number.isFinite(lat) || !Number.isFinite(lon)) return;

    const rRf = Math.max(100, Number(rfRadiusM) || 1500);
    const rSearch = Math.max(100, Number(searchRadiusM) || 1000);
    const diff = rRf - rSearch;
    const relationText =
      diff > 0
        ? `RF-ring is ${diff} m groter dan zoekcirkel`
        : diff < 0
          ? `RF-ring valt binnen zoekcirkel (${Math.abs(diff)} m kleiner)`
          : 'RF-ring is gelijk aan zoekcirkel';

    rfOverlayLayer = L.layerGroup().addTo(mapObj);
    const circle = L.circle([lat, lon], {
      radius: rRf,
      color: '#0284c7',
      weight: 3,
      dashArray: '8,6',
      fillColor: '#0ea5e9',
      fillOpacity: 0.05
    })
      .bindPopup(`📡 RF-ring: ${rRf} m · ${relationText}${rfResult ? ` · Marge ${rfResult.marginDb} dB` : ''}`)
      .addTo(rfOverlayLayer);

    circle.bindTooltip(`RF ${rRf} m`, { permanent: false, direction: 'top' });

    const bounds = circle.getBounds();
    if (lastSearchCircleBounds) {
      bounds.extend(lastSearchCircleBounds);
    }
    setTimeout(() => {
      mapObj.invalidateSize();
      mapObj.fitBounds(bounds, { padding: [18, 18] });
    }, 120);
  }

  const origRenderZonesMap = window.renderZonesMap;
  if (typeof origRenderZonesMap === 'function') {
    window.renderZonesMap = function patchedRenderZonesMap(lat, lon, radiusMeters, relevantAreas, infraResult) {
      origRenderZonesMap(lat, lon, radiusMeters, relevantAreas, infraResult);
      if (window.L && Number.isFinite(lat) && Number.isFinite(lon)) {
        const deg = (Number(radiusMeters) || 1000) / 111320;
        lastSearchCircleBounds = L.latLngBounds([lat - deg, lon - deg], [lat + deg, lon + deg]);
      }
      if (window.__lastN2kResult) {
        drawNatura2000Overlay(window.__lastN2kResult);
      }
      const rfEnabled = Boolean(document.getElementById('rfToggle')?.checked);
      const rfRadiusM = Number(document.getElementById('rfRadius')?.value) || 1500;
      if (rfEnabled) {
        drawRfRingAndCompare(lat, lon, rfRadiusM, radiusMeters, window.__lastRfResult);
      }
    };
  }

  const origRefreshRf = window.refreshRfCoverage;
  if (typeof origRefreshRf === 'function') {
    window.refreshRfCoverage = async function patchedRefreshRfCoverage() {
      await origRefreshRf();
      const lat = Number(document.getElementById('lat')?.value);
      const lon = Number(document.getElementById('lon')?.value);
      const radiusMeters = Number(document.getElementById('radius')?.value) || 1000;
      const rfRadiusM = Number(document.getElementById('rfRadius')?.value) || 1500;
      const summaryEl = document.getElementById('rfSummary');
      const rf = window.__lastRfResult;

      if (document.getElementById('rfToggle')?.checked && Number.isFinite(lat) && Number.isFinite(lon)) {
        drawRfRingAndCompare(lat, lon, rfRadiusM, radiusMeters, rf);
        if (summaryEl && rf) {
          const cmp =
            rfRadiusM > radiusMeters
              ? `RF > zoekcirkel (+${rfRadiusM - radiusMeters} m)`
              : rfRadiusM < radiusMeters
                ? `RF < zoekcirkel (-${radiusMeters - rfRadiusM} m)`
                : 'RF = zoekcirkel';
          summaryEl.innerHTML =
            `<strong>${escapeHtml(rf.status)}</strong> · ${escapeHtml(rf.profileLabel)} · ` +
            `RF ${rfRadiusM} m vs. zoekcirkel ${radiusMeters} m (${cmp}) · ` +
            `FSPL ${rf.fsplDb} dB · Marge ${rf.marginDb} dB`;
        }
      } else if (rfOverlayLayer) {
        const mapObj = window.zonesMapInstance || window.map;
        try { mapObj?.removeLayer(rfOverlayLayer); } catch (_) {}
        rfOverlayLayer = null;
      }
    };
  }
})();

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js?v=74').catch(() => {});
