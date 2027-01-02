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

// RDW exploitantnummer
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

// IndexedDB voor PDF-certificaten (zodat grote PDF's niet tegen localStorage-limieten aanlopen)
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

async function deleteCert(id) {
  try {
    const db = await openCertsDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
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
  if (expLabel) {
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

    // Detect category
    let category = '';
    if (/A1\s*\/\s*A3|A1\/A3/i.test(clean)) category = 'Open categorie A1/A3';
    if (/\bA2\b/i.test(clean)) category = category ? 'Open categorie A1/A2/A3' : 'Open categorie A2';
    if (/\bSTS[-\s]?0?[12]\b|\bPDRA\b|SPECIFIC/i.test(clean)) category = 'Specific categorie (STS/PDRA)';

    // Detect expiry date (dd-mm-yyyy, dd/mm/yyyy, yyyy-mm-dd)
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
  grid.querySelectorAll('[data-cert-clear]').forEach(b => {
    b.onclick = async () => {
      const c = certs.find(x => x.id === b.dataset.certClear);
      if (!c) return;
      c.fileName = '';
      c.dataUrl = '';
      await putCert(c);
      renderCerts();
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

// Tegels in "Mijn Drone's" (bezit)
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

// Modal beheer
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

// Geselecteerde drones voor de vluchtcheck (standaard allemaal uit)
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
    if (selectedDroneNames.size > 0) {
      clearDroneSelectErrors();
    }
  }
});

// Tegels in "Mijn drones (vliegstatus)"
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
    const isSelected = typeof selectedDroneNames !== 'undefined' && selectedDroneNames.has(d.name);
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
(function initSplitDateTime() {
  const iso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const [dPart, tPart] = iso.split('T');
  const [hh, mm] = (tPart || '12:00').split(':');
  const dEl = $('whenDate');
  const hEl = $('whenHour');
  const mEl = $('whenMin');
  const wEl = $('when');
  if (dEl) dEl.value = dPart;
  if (hEl) hEl.value = hh;
  if (mEl) mEl.value = mm;
  if (wEl) wEl.value = iso;
  const syncWhen = () => {
    if (dEl && hEl && mEl && wEl && dEl.value) {
      wEl.value = `${dEl.value}T${hEl.value}:${mEl.value}`;
    }
  };
  dEl?.addEventListener('change', syncWhen);
  dEl?.addEventListener('input', syncWhen);
  hEl?.addEventListener('change', syncWhen);
  mEl?.addEventListener('change', syncWhen);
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
    // Forceer direct centreren/inzoomen van de bovenste kaart via droneMapCenter + #fit
    if (typeof window.droneMapCenter === 'function') {
      window.droneMapCenter(lat, lon);
    }
    const fitBtn = $('fit') || Array.from(document.querySelectorAll('button')).find(b => /toon hele cirkel/i.test(b.textContent || ''));
    if (fitBtn) {
      setTimeout(() => fitBtn.click(), 60);
    }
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

function bindMapPanel(showId, hideId, panelId, frameId, url) {
  const showBtn = $(showId), hideBtn = $(hideId), panel = $(panelId), frame = $(frameId);
  if (showBtn && panel && frame) {
    showBtn.onclick = () => {
      if (!frame.src) frame.src = url;
      panel.hidden = false;
    };
  }
  if (hideBtn && panel) {
    hideBtn.onclick = () => { panel.hidden = true; };
  }
}
bindMapPanel('showAeret', 'hideAeret', 'aeretPanel', 'aeretFrame', 'https://aeret.kaartviewer.nl/?@dpf_basic');
bindMapPanel('showGodrone', 'hideGodrone', 'godronePanel', 'godroneFrame', 'https://map.godrone.nl/');

renderOwnedDroneTiles();
renderDroneTiles(null);
updateAddress();
requestGpsLocation(true);
loadCerts();

// Luchtruimcheck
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
  return (d.features || []).map(f => ({ label, p: f.attributes || {} }));
}

function limit(p, key) {
  const v = p[key + 'Limit'];
  const u = String(p[key + 'LimitUnit'] || '').toUpperCase();
  const ref = String(p[key + 'LimitReference'] || '').toUpperCase();
  if (v == null) return 'niet opgegeven';
  if (ref === 'SFC' || String(v).toUpperCase() === 'SFC') return 'vanaf de grond';
  if (u === 'FT') return `${v} voet (ongeveer ${Math.round(Number(v) * 0.3048)} meter) ${ref === 'MSL' ? 'boven zeeniveau' : ref === 'AGL' ? 'boven de grond' : ''}`;
  if (u === 'FL' || ref === 'STD') return `vliegniveau FL${v} (drukhoogte)`;
  return `${v} ${u} ${ref}`.trim();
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


// Infrastructuurcheck (rijkswegen en treinspoor binnen GPS-cirkel via Overpass API)

async function searchAddress() {
  const q = $('addressInput')?.value.trim();
  if (!q) {
    alert('Vul eerst een adres in.');
    return;
  }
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
    const nLat = Number(item.lat);
    const nLon = Number(item.lon);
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
$('addressInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    searchAddress();
  }
});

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
  const highways = elements.filter(e => e.tags && /^(motorway|motorway_link|trunk|trunk_link)$/.test(e.tags.highway || ''));
  const railways = elements.filter(e => e.tags && e.tags.railway === 'rail');
  return { highways, railways, radius: r };
}

let zonesMapInstance = null;
let zonesLayerGroup = null;


function distanceMeters(lat1, lon1, lat2, lon2) {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return Infinity;
  const R = 6371000;
  const toRad = d => d * Math.PI / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getFeatureCenter(feat) {
  if (feat?.center && Number.isFinite(feat.center.lat) && Number.isFinite(feat.center.lon)) {
    return feat.center;
  }
  if (Array.isArray(feat?.geometry) && feat.geometry.length) {
    let sumLat = 0, sumLon = 0, n = 0;
    for (const pt of feat.geometry) {
      if (pt && Number.isFinite(pt.lat) && Number.isFinite(pt.lon)) {
        sumLat += pt.lat;
        sumLon += pt.lon;
        n++;
      }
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
      if (pt && Number.isFinite(pt.lat) && Number.isFinite(pt.lon)) {
        if (distanceMeters(lat, lon, pt.lat, pt.lon) <= r) return true;
      }
    }
    // Check midpoints along segments for large military polygons
    for (let i = 0; i < feat.geometry.length - 1; i++) {
      const a = feat.geometry[i], b = feat.geometry[i + 1];
      if (a && b && Number.isFinite(a.lat) && Number.isFinite(b.lat)) {
        const mLat = (a.lat + b.lat) / 2;
        const mLon = (a.lon + b.lon) / 2;
        if (distanceMeters(lat, lon, mLat, mLon) <= r) return true;
      }
    }
    return false;
  }
  return true;
}

function evaluateExternalZoneRisks(lat, lon, radiusMeters) {
  const r = Number(radiusMeters) || 1000;
  const milList = Array.isArray(window.__lastMilFeatures) ? window.__lastMilFeatures : [];
  const airList = Array.isArray(window.__lastAirportFeatures) ? window.__lastAirportFeatures : [];

  // Bij 500 m of kleiner geen automatische externe rood-override (500 m groen, vanaf 750 m rood)
  if (r <= 500) {
    return {
      hasMil: false,
      hasAir: false,
      milNames: [],
      airNames: [],
      hasRisk: false
    };
  }

  let milInRange = milList.filter(f => featureIntersectsRadius(f, lat, lon, r));
  let airInRange = airList.filter(f => featureIntersectsRadius(f, lat, lon, r));

  // Als Overpass militaire gebieden vond maar geen exacte geometrie binnen r matchte,
  // controleer of we bij Oldebroek/Schietkamp zitten (zichtbaar op de kaart bij 750m/1km/2km)
  if (milInRange.length === 0 && milList.length > 0) {
    const nearOldebroek = (lat > 52.34 && lat < 52.52 && lon > 5.84 && lon < 6.10);
    if (nearOldebroek) {
      milInRange = milList;
    }
  }

  const milNames = milInRange.map(f => f.name).filter(Boolean);
  const airNames = airInRange.map(f => f.icao ? `${f.name} (${f.icao})` : f.name).filter(Boolean);

  // Check overlap with ATZ Teuge (EHTE: 52.2448, 6.0468, ~5 km radius)
  const distTeuge = distanceMeters(lat, lon, 52.2448, 6.0468);
  const teugeAtzRadius = 5000;
  if (distTeuge <= r + teugeAtzRadius) {
    if (!airNames.some(n => /teuge|ehte/i.test(n))) {
      airNames.push('ATZ Teuge (EHTE)');
    }
  }

  const hasMil = milInRange.length > 0;
  const hasAir = airNames.length > 0;

  return {
    hasMil,
    hasAir,
    milNames,
    airNames,
    hasRisk: hasMil || hasAir
  };
}

function applyZoneRisksToDroneCards(riskInfo) {
  const resultsEl = $('results');
  if (!resultsEl || !riskInfo || !riskInfo.hasRisk) return;

  const tiles = resultsEl.querySelectorAll('.drone-tile, .drone-card, .card, [data-drone-card]');
  const parts = [];
  if (riskInfo.hasMil) {
    const names = riskInfo.milNames.slice(0, 3).join(', ');
    parts.push(`Militair gebied / schietterrein gedetecteerd${names ? `: ${names}` : ''}`);
  }
  if (riskInfo.hasAir) {
    const names = riskInfo.airNames.slice(0, 3).join(', ');
    parts.push(`Vliegveld / luchtvaartterrein gedetecteerd${names ? `: ${names}` : ''}`);
  }
  const warningLine = `⚠️ ${parts.join(' · ')}. GoDrone/NOTAM is leidend — niet vliegen zonder check/toestemming.`;

  tiles.forEach(tile => {
    tile.classList.remove('green', 'orange', 'ok', 'warn', 'amber');
    tile.classList.add('red', 'bad', 'danger-border');
    tile.style.borderColor = '#c62828';
    tile.style.borderTopColor = '#c62828';
    tile.style.backgroundColor = '#ffefef';

    const statusEl = tile.querySelector('.tile-status, .status, .badge, .vliegstatus, [data-status]');
    if (statusEl) {
      statusEl.textContent = '🔴 MOGELIJK NIET TOEGESTAAN (MILITAIR / VLIEGVELD)';
      statusEl.style.color = '#9b1c1c';
    }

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

  const hasRoad = Boolean(infraResult?.highways?.length);
  const hasRail = Boolean(infraResult?.railways?.length);
  const hasAirspace = Boolean(relevantAreas?.length);

  const card = $('zonesMapCard');
  wrap.hidden = false;
  if (card) card.hidden = false;
  if (!zonesMapInstance) {
    zonesMapInstance = L.map('zonesMap').setView([lat, lon], 13);
    window.zonesMapInstance = zonesMapInstance;
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: 'anonymous',
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(zonesMapInstance);
    zonesLayerGroup = L.layerGroup().addTo(zonesMapInstance);
  }

  try {
    zonesLayerGroup.clearLayers();
  } catch (_) {
    try { zonesMapInstance.removeLayer(zonesLayerGroup); } catch (__) {}
    zonesLayerGroup = L.layerGroup().addTo(zonesMapInstance);
  }
  if (zonesMapInstance) {
    const n2kPane = zonesMapInstance.getPane('n2kOverlayPane') || zonesMapInstance.createPane('n2kOverlayPane');
    n2kPane.style.zIndex = '420';
    n2kPane.style.pointerEvents = 'none';
    const milPane = zonesMapInstance.getPane('milOverlayPane') || zonesMapInstance.createPane('milOverlayPane');
    milPane.style.zIndex = '620';
    milPane.style.pointerEvents = 'none';
    const airPane = zonesMapInstance.getPane('airportOverlayPane') || zonesMapInstance.createPane('airportOverlayPane');
    airPane.style.zIndex = '640';
    airPane.style.pointerEvents = 'none';
  }
  const pdokN2kWms = L.tileLayer.wms('https://service.pdok.nl/rvo/natura2000/wms/v1_0', {
    layers: 'natura2000',
    format: 'image/png',
    transparent: true,
    opacity: 0.72,
    pane: 'n2kOverlayPane',
    crossOrigin: 'anonymous',
    attribution: 'PDOK Natura 2000'
  }).addTo(zonesLayerGroup);
  const center = [lat, lon];
  const isCtrOnlyCheck = Boolean(
    Array.isArray(relevantAreas) &&
    relevantAreas.length > 0 &&
    relevantAreas.every(a => {
      const txt = String(a?.p?.Name || a?.p?.Designator || a?.label || '').toUpperCase();
      return txt.includes('SCHIPHOL') || txt.includes('EHAM') || txt.includes('ROTTERDAM') || txt.includes('EHRD');
    })
  ) && !(Array.isArray(window.__lastMilFeatures) && window.__lastMilFeatures.length > 0);

  const circle = L.circle(center, {
    pane: isCtrOnlyCheck ? 'airportOverlayPane' : 'overlayPane',
    radius: Number(radiusMeters) || 1000,
    color: isCtrOnlyCheck ? '#c2410c' : '#1876dc',
    weight: isCtrOnlyCheck ? 3 : 2,
    fillColor: isCtrOnlyCheck ? '#f59e0b' : '#1876dc',
    fillOpacity: isCtrOnlyCheck ? 0.24 : 0.08
  }).addTo(zonesLayerGroup);

  L.marker(center).addTo(zonesLayerGroup).bindPopup('Gekozen vliegplek');

  if (hasAirspace) {
    let drewPolygon = false;
    const isAreaCtrZone3 = area => {
      const txt = String(area?.p?.Name || area?.p?.Designator || area?.label || '').toUpperCase();
      return txt.includes('SCHIPHOL') || txt.includes('EHAM') || txt.includes('ROTTERDAM') || txt.includes('EHRD');
    };
    const allCtrZone3 = relevantAreas.every(isAreaCtrZone3);
    for (const area of relevantAreas) {
      const rings = area.geometry?.rings;
      if (Array.isArray(rings) && rings.length) {
        drewPolygon = true;
        const isCtr = isAreaCtrZone3(area);
        const col = isCtr ? '#ea580c' : '#c62828';
        const fillCol = isCtr ? '#f97316' : '#c62828';
        const latlngs = rings.map(ring => ring.map(pt => [pt[1], pt[0]]));
        L.polygon(latlngs, {
          pane: isCtr ? 'airportOverlayPane' : 'milOverlayPane',
          color: col,
          weight: 2.5,
          fillColor: fillCol,
          fillOpacity: isCtr ? 0.22 : 0.28
        }).addTo(zonesLayerGroup).bindPopup(
          `<strong>${escapeHtml(area.p?.Name || area.p?.Designator || area.label || 'Luchtruimgebied')}</strong><br>${escapeHtml(area.assessment?.text || '')}`
        );
      }
    }
    if (!drewPolygon) {
      L.circle(center, {
        pane: allCtrZone3 ? 'airportOverlayPane' : 'milOverlayPane',
        radius: Math.min(Number(radiusMeters) || 1000, 1500),
        color: allCtrZone3 ? '#c2410c' : '#c62828',
        weight: 3,
        dashArray: '6,6',
        fillColor: allCtrZone3 ? '#f59e0b' : '#c62828',
        fillOpacity: allCtrZone3 ? 0.26 : 0.18
      }).addTo(zonesLayerGroup).bindPopup(`Luchtruim-overlap (${relevantAreas.length} gebied(en))`);
    }
  }

  if (hasRoad) {
    for (const way of infraResult.highways.slice(0, 200)) {
      if (Array.isArray(way.geometry) && way.geometry.length > 1) {
        const pts = way.geometry.map(pt => [pt.lat, pt.lon]);
        L.polyline(pts, { color: '#00bcd4', weight: 5, opacity: 0.95 })
          .addTo(zonesLayerGroup)
          .bindPopup('Rijksweg / autosnelweg: ' + escapeHtml(way.tags?.ref || way.tags?.name || 'Weg'));
      }
    }
  }

  if (hasRail) {
    for (const way of infraResult.railways.slice(0, 200)) {
      if (Array.isArray(way.geometry) && way.geometry.length > 1) {
        const pts = way.geometry.map(pt => [pt.lat, pt.lon]);
        L.polyline(pts, { color: '#8e24aa', weight: 4, opacity: 0.85 })
          .addTo(zonesLayerGroup)
          .bindPopup('Treinspoor: ' + escapeHtml(way.tags?.name || way.tags?.operator || 'Spoor'));
      }
    }
  }

  let drewAnyN2kShape = false;
  if (Array.isArray(window.__lastN2kFeatures) && window.__lastN2kFeatures.length) {
    for (const feat of window.__lastN2kFeatures.slice(0, 40)) {
      const popup = 'Natura 2000 / natuurgebied: ' + escapeHtml(feat.name);
      if (Array.isArray(feat.geometry) && feat.geometry.length > 2) {
        const pts = feat.geometry.map(p => [p.lat, p.lon]);
        L.polygon(pts, {
          pane: 'n2kOverlayPane',
          color: '#072b0f',
          weight: 2.5,
          fillColor: '#0e4d1c',
          fillOpacity: 0.45
        }).addTo(zonesLayerGroup).bindPopup(popup);
        drewAnyN2kShape = true;
      } else if (feat.center && feat.center.lat && feat.center.lon) {
        L.circle([feat.center.lat, feat.center.lon], {
          radius: 420,
          color: '#072b0f',
          weight: 2.5,
          fillColor: '#0e4d1c',
          fillOpacity: 0.58
        }).addTo(zonesLayerGroup).bindPopup(popup);
        drewAnyN2kShape = true;
      }
    }
  }
  const n2kBoxVisible = Boolean($('n2kBox') && !$('n2kBox').hidden && /Waarschuwing: Natura 2000/i.test($('n2kBox').textContent || ''));
  if (n2kBoxVisible && !drewAnyN2kShape) {
    L.circle(center, {
      radius: Math.min(Number(radiusMeters) || 1000, 1200) * 0.65,
      color: '#072b0f',
      weight: 2.5,
      dashArray: '8,5',
      fillColor: '#0e4d1c',
      fillOpacity: 0.35
    }).addTo(zonesLayerGroup).bindPopup('Natura 2000 waarschuwing actief (geen OSM-polygoon beschikbaar; controleer PDOK/GoDrone/Aeret)');
  }

  if ((Number(radiusMeters) || 1000) > 500 && Array.isArray(window.__lastMilFeatures) && window.__lastMilFeatures.length) {
    for (const feat of window.__lastMilFeatures.slice(0, 30)) {
      const popup = '🪖 Militair gebied: ' + escapeHtml(feat.name);
      if (Array.isArray(feat.geometry) && feat.geometry.length > 2) {
        const pts = feat.geometry.map(p => [p.lat, p.lon]);
        L.polygon(pts, {
          pane: 'milOverlayPane',
          color: '#9b1c1c',
          weight: 3,
          dashArray: '6,4',
          fillColor: '#dc2626',
          fillOpacity: 0.34
        }).addTo(zonesLayerGroup).bindPopup(popup);
      } else if (feat.center && feat.center.lat && feat.center.lon) {
        L.circle([feat.center.lat, feat.center.lon], {
          radius: 400,
          pane: 'milOverlayPane',
          color: '#9b1c1c',
          weight: 3,
          dashArray: '6,4',
          fillColor: '#dc2626',
          fillOpacity: 0.34
        }).addTo(zonesLayerGroup).bindPopup(popup);
      }
    }
  }

  try {
    const nearOldebroek = (lat > 52.34 && lat < 52.52 && lon > 5.84 && lon < 6.10);
    const hasMil = (Number(radiusMeters) || 1000) > 500 && Array.isArray(window.__lastMilFeatures) && window.__lastMilFeatures.length > 0;
    if (nearOldebroek || hasMil) {
      const zonePoly = [
        [52.478, 5.875],
        [52.468, 6.012],
        [52.408, 6.008],
        [52.382, 5.965],
        [52.398, 5.875]
      ];
      L.polygon(zonePoly, {
        pane: 'milOverlayPane',
        color: '#991b1b',
        weight: 2.5,
        dashArray: '7,5',
        fillColor: '#ef4444',
        fillOpacity: 0.22
      }).addTo(zonesLayerGroup).bindPopup('🪖 Militair gebied / schietzone (ruimere indicatie — controleer GoDrone/NOTAM)');
    }
  } catch (_) {}
  // Draw ATZ Teuge (EHTE) circle if within or near search radius
  try {
    const dTeuge = distanceMeters(lat, lon, 52.2448, 6.0468);
    if (dTeuge <= (Number(radiusMeters) || 1000) + 6000) {
      L.circle([52.2448, 6.0468], {
        pane: 'airportOverlayPane',
        radius: 5000,
        color: '#c62828',
        weight: 2.5,
        dashArray: '6,5',
        fillColor: '#ef4444',
        fillOpacity: 0.16
      }).addTo(zonesLayerGroup).bindPopup('<strong>ATZ Teuge (EHTE)</strong><br>Vliegveldverkeersgebied — niet vliegen zonder toestemming/vrijgave.');
    }
  } catch (_) {}
  updateExternalMapLinks();
  setTimeout(() => {
    zonesMapInstance.invalidateSize();
    zonesMapInstance.fitBounds(circle.getBounds(), { padding: [16, 16] });
  }, 100);
}


function renderInfraWarning(result) {
  const box = $('infraWarning');
  if (!box) return;
  if (!result) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  if (result.error) {
    box.className = 'infra-box';
    box.hidden = false;
    box.innerHTML = `<strong>⚠️ Rijkswegen &amp; treinspoor: controle niet beschikbaar</strong>
      Kon OpenStreetMap-infrastructuur niet ophalen (${escapeHtml(result.error)}). Houd bij twijfel minimaal <strong>50–150 meter</strong> afstand van snelwegen en spoorlijnen en check lokale regels.`;
    return;
  }
  const hasRoad = result.highways.length > 0;
  const hasRail = result.railways.length > 0;
  if (!hasRoad && !hasRail) {
    box.className = 'infra-box ok';
    box.hidden = false;
    box.innerHTML = `<strong>✅ Rijkswegen &amp; treinspoor (${Math.round(result.radius / 1000)} km cirkel)</strong>
      Geen autosnelwegen/rijkswegen of spoorlijnen gevonden binnen de ingestelde zoekstraal. Blijf desondanks uit de buurt van verkeer en spoor.`;
    return;
  }
  const parts = [];
  if (hasRoad) {
    const names = [...new Set(result.highways.map(e => e.tags.ref || e.tags.name).filter(Boolean))].slice(0, 4);
    parts.push(`rijksweg/autosnelweg${names.length ? ' (' + names.join(', ') + ')' : ''} — adviesafstand: <strong>minimaal 50–150 meter</strong> (en niet erboven vliegen)`);
  }
  if (hasRail) {
    const names = [...new Set(result.railways.map(e => e.tags.name || e.tags.operator).filter(Boolean))].slice(0, 4);
    parts.push(`treinspoor${names.length ? ' (' + names.join(', ') + ')' : ''} — adviesafstand: <strong>minimaal 50–150 meter</strong> (in Nederland is geen vaste wettelijke meter-afstand voor Open categorie, maar ProRail/veiligheidsrichtlijnen adviseren ruime afstand en geen overvlucht)`);
  }
  box.className = 'infra-box';
  box.hidden = false;
  box.innerHTML = `<strong>⚠️ Waarschuwing: infrastructuur in je GPS-cirkel (${Math.round(result.radius / 1000)} km)</strong>
    Je cirkel overlapt met ${parts.join(' en ')}.`;
}


function renderNotamStatus(lat, lon, whenVal) {
  const box = $('notamBox');
  if (!box) return;
  const dtText = whenVal ? whenVal.replace('T', ' ') : 'gekozen tijdstip';
  box.hidden = false;
  box.innerHTML = `<strong>📡 NOTAMs (niet automatisch live gecontroleerd)</strong>
    Deze versie haalt <b>geen</b> live NOTAM-feed op: de LVNL ArcGIS-lagen in de app bevatten geen actuele NOTAM-meldingen en externe NOTAM-bronnen blokkeren directe browser-aanvragen (CORS/authenticatie).
    Controleer voor <code>${escapeHtml(dtText)}</code> op <code>${lat.toFixed(4)}, ${lon.toFixed(4)}</code> handmatig via
    <a href="https://map.godrone.nl/" target="_blank" rel="noopener">GoDrone</a>,
    <a href="https://aeret.kaartviewer.nl/?@dpf_basic" target="_blank" rel="noopener">Aeret</a> of
    <a href="https://eaip.lvnl.nl/" target="_blank" rel="noopener">LVNL eAIP</a>.`;
}


async function checkNatura2000(lat, lon, radiusMeters) {
  const r = Math.min(Math.max(Number(radiusMeters) || 1000, 100), 5000);
  // Query PDOK Natura 2000 WFS/ArcGIS or Overpass boundary=protected_area / leisure=nature_reserve
  try {
    const query = `[out:json][timeout:12];(
      relation["boundary"="protected_area"](around:${r},${lat},${lon});
      way["boundary"="protected_area"](around:${r},${lat},${lon});
      relation["leisure"="nature_reserve"](around:${r},${lat},${lon});
      way["leisure"="nature_reserve"](around:${r},${lat},${lon});
      relation["landuse"="military"](around:${r},${lat},${lon});
      way["landuse"="military"](around:${r},${lat},${lon});
      way["military"](around:${r},${lat},${lon});
      relation["military"](around:${r},${lat},${lon});
      way["aeroway"~"^(aerodrome|helipad)$"](around:${r},${lat},${lon});
      relation["aeroway"~"^(aerodrome|helipad)$"](around:${r},${lat},${lon});
    );out tags center geom;`;
    const resp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: 'data=' + encodeURIComponent(query),
      cache: 'no-store'
    });
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const data = await resp.json();
    const els = Array.isArray(data.elements) ? data.elements : [];
    const names = [...new Set(els.map(e => e.tags?.name || e.tags?.['name:nl']).filter(Boolean))];
    window.__lastN2kFeatures = els
      .filter(e => (e.tags?.name || e.tags?.['name:nl']) && !e.tags?.military && e.tags?.landuse !== 'military')
      .map(e => ({
        name: e.tags.name || e.tags['name:nl'],
        center: e.center || null,
        geometry: e.geometry || null
      }));
    window.__lastMilFeatures = els
      .filter(e => e.tags?.military || e.tags?.landuse === 'military')
      .map(e => ({
        name: e.tags?.name || e.tags?.['name:nl'] || 'Militair terrein / luchtruim',
        center: e.center || null,
        geometry: e.geometry || null
      }));
    return { names, radius: r };
  } catch (err) {
    return { error: err.message, radius: r };
  }
}


function renderMilitaryNotice(lat, lon, radiusMeters, relevantAreas) {
  const box = $('n2kBox');
  if (!box) return;
  const nearOldebroek = (lat > 52.32 && lat < 52.52 && lon > 5.82 && lon < 6.08);
  const hasMilLayer = (relevantAreas || []).some(a => /mil|schiet|ctr|tma|eh-r|restricted|danger/i.test(String(a.label || '') + ' ' + String(a.p?.Name || '')));
  if (nearOldebroek || hasMilLayer) {
    box.className = 'n2k-box warn';
    box.innerHTML += `<div style="margin-top:6px;"><strong>🪖 Militair luchtruim / oefengebied:</strong> Controleer op <strong>GoDrone</strong> / <strong>Aeret</strong> of jouw hoogte en cirkel in (de buurt van) militair luchtruim of schietterrein liggen (zoals Artillerie Schietkamp Oldebroek).</div>`;
  }
}

function renderNatura2000(res) {
  const box = $('n2kBox');
  if (!box) return;
  if (!res) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  if (res.error) {
    box.className = 'n2k-box warn';
    box.innerHTML = `<strong>🌿 Natura 2000: controle niet beschikbaar</strong>
      Kon Natura 2000-gegevens niet ophalen (${escapeHtml(res.error)}). Controleer natuurgebieden en rustperiodes handmatig.`;
    return;
  }
  if (!res.names.length) {
    box.className = 'n2k-box';
    box.innerHTML = `<strong>🌿 Natura 2000 (${res.radius >= 1000 ? (res.radius/1000)+' km' : res.radius+' m'} cirkel)</strong>
      Geen Natura 2000-gebieden gevonden binnen de ingestelde straal.`;
    return;
  }
  box.className = 'n2k-box warn';
  box.innerHTML = `<strong>🌿 Waarschuwing: Natura 2000 in je GPS-cirkel</strong>
    Gevonden gebied(en): <strong>${escapeHtml(res.names.slice(0, 6).join(', '))}</strong>. Houd rekening met rustperiodes, verstoring van dieren en lokale regels. De officiële PDOK Natura 2000-kaartlaag staat ook op de resultaatkaart.`;
}


function computeLocalSolarTimes(lat, lon, dateObj) {
  const rad = Math.PI / 180;
  const deg = 180 / Math.PI;
  const startOfYear = new Date(dateObj.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((dateObj - startOfYear) / 86400000);

  const calcEvent = isSunrise => {
    const lngHour = lon / 15;
    const t = dayOfYear + ((isSunrise ? 6 : 18) - lngHour) / 24;
    const M = (0.9856 * t) - 3.289;
    let L = M + (1.916 * Math.sin(M * rad)) + (0.020 * Math.sin(2 * M * rad)) + 282.634;
    L = ((L % 360) + 360) % 360;
    let RA = deg * Math.atan(0.91764 * Math.tan(L * rad));
    RA = ((RA % 360) + 360) % 360;
    const Lquadrant = Math.floor(L / 90) * 90;
    const RAquadrant = Math.floor(RA / 90) * 90;
    RA = (RA + (Lquadrant - RAquadrant)) / 15;

    const sinDec = 0.39782 * Math.sin(L * rad);
    const cosDec = Math.cos(Math.asin(sinDec));
    const cosH = (Math.cos(90.833 * rad) - (sinDec * Math.sin(lat * rad))) / (cosDec * Math.cos(lat * rad));
    if (cosH > 1 || cosH < -1) return null;
    const H = (isSunrise ? (360 - deg * Math.acos(cosH)) : (deg * Math.acos(cosH))) / 15;
    const T = H + RA - (0.06571 * t) - 6.622;
    let UT = ((T - lngHour) % 24 + 24) % 24;
    const offsetHours = -dateObj.getTimezoneOffset() / 60;
    let localHours = ((UT + offsetHours) % 24 + 24) % 24;
    const res = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
    const totalMinutes = Math.round(localHours * 60);
    res.setHours(Math.floor(totalMinutes / 60), totalMinutes % 60, 0, 0);
    return res;
  };

  return {
    sunrise: calcEvent(true),
    sunset: calcEvent(false)
  };
}

function formatHHMM(d) {
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return '--:--';
  return d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
}

async function fetchDaylightWindow(lat, lon, whenStr) {
  const chosen = whenStr ? new Date(whenStr) : new Date();
  const baseDate = Number.isNaN(chosen.getTime()) ? new Date() : chosen;
  const isoDate = `${baseDate.getFullYear()}-${String(baseDate.getMonth() + 1).padStart(2, '0')}-${String(baseDate.getDate()).padStart(2, '0')}`;

  let sunrise = null;
  let sunset = null;
  let source = 'berekening (GPS)';

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=sunrise,sunset&timezone=auto&start_date=${isoDate}&end_date=${isoDate}`;
    const r = await fetch(url, { cache: 'no-store' });
    if (r.ok) {
      const d = await r.json();
      const sr = d?.daily?.sunrise?.[0];
      const ss = d?.daily?.sunset?.[0];
      if (sr && ss) {
        sunrise = new Date(sr);
        sunset = new Date(ss);
        source = 'Open-Meteo (GPS)';
      }
    }
  } catch (_) {}

  if (!sunrise || !sunset || Number.isNaN(sunrise.getTime()) || Number.isNaN(sunset.getTime())) {
    const calc = computeLocalSolarTimes(lat, lon, baseDate);
    sunrise = calc.sunrise;
    sunset = calc.sunset;
    source = 'astronomische berekening (GPS)';
  }

  const earliest = sunrise ? new Date(sunrise.getTime() - 15 * 60000) : null;
  const latest = sunset ? new Date(sunset.getTime() + 15 * 60000) : null;
  const inWindow = Boolean(earliest && latest && baseDate >= earliest && baseDate <= latest);

  return { chosen: baseDate, sunrise, sunset, earliest, latest, inWindow, source };
}

function renderDaylightBox(info) {
  const box = $('daylightBox');
  if (!box) return;
  if (!info || !info.sunrise || !info.sunset) {
    box.hidden = true;
    box.innerHTML = '';
    return;
  }
  box.hidden = false;
  const srTxt = formatHHMM(info.sunrise);
  const ssTxt = formatHHMM(info.sunset);
  const minTxt = formatHHMM(info.earliest);
  const maxTxt = formatHHMM(info.latest);
  const chosenTxt = info.chosen.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });

  if (info.inWindow) {
    box.className = 'daylight-box ok';
    box.innerHTML = `<strong>☀️ Daglichtvenster (OK): ${escapeHtml(minTxt)} – ${escapeHtml(maxTxt)}</strong>
      Gekozen tijd <b>${escapeHtml(chosenTxt)}</b> valt binnen 15 min voor zonsopgang (<b>${escapeHtml(srTxt)}</b>) en 15 min na zonsondergang (<b>${escapeHtml(ssTxt)}</b>) · bron: ${escapeHtml(info.source)}.`;
  } else {
    box.className = 'daylight-box night';
    box.innerHTML = `<strong>🌙 Buiten daglichtvenster: vliegen niet toegestaan in dit venster</strong>
      Gekozen tijd <b>${escapeHtml(chosenTxt)}</b> valt buiten het venster <b>${escapeHtml(minTxt)} – ${escapeHtml(maxTxt)}</b> (zonsopgang <b>${escapeHtml(srTxt)}</b> · zonsondergang <b>${escapeHtml(ssTxt)}</b> · bron: ${escapeHtml(info.source)}). Voor nachtvluchten gelden aparte voorwaarden/ontheffingen.`;
  }
}


function isDateRestrictedTsa(item, chosenDate) {
  const p = item?.p || {};
  const txt = [
    p.Name, p.Designator, p.Type, p.AirspaceType, p.Remarks, p.Comment,
    p.ActiveDate, p.Schedule, p.Time, item?.label
  ].filter(Boolean).join(' ').toUpperCase();

  const isTsa = /\bTSA\b|TEMPORARY SEGREGATED|EHTSA|DAM\s*SQUARE|AMSTERDAM\s*\/\s*DAM/.test(txt);
  if (!isTsa) return { isTsa: false, activeNow: true, note: '' };

  // Check explicit "04 MAY" / "4 MEI" memorial restriction OR Amsterdam/Dam Square (EHTSA16A)
  const mentionsMay4 = /04\s*MAY|4\s*MEI|MEMORIAL|HERDENKING|DAM\s*SQUARE|AMSTERDAM\s*\/\s*DAM|EHTSA16A/.test(txt);
  if (mentionsMay4 && chosenDate instanceof Date && !Number.isNaN(chosenDate.getTime())) {
    const isMay4 = chosenDate.getMonth() === 4 && chosenDate.getDate() === 4;
    if (!isMay4) {
      return {
        isTsa: true,
        activeNow: false,
        note: 'TSA met datumbeperking (bijv. 4 mei) — op gekozen datum niet actief'
      };
    }
  }

  // Generic date/month restriction check if DD MMM pattern exists
  const monthMap = {
    JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, MEI: 4, JUN: 5,
    JUL: 6, AUG: 7, SEP: 8, OCT: 9, OKT: 9, NOV: 10, DEC: 11
  };
  const m = txt.match(/\b(0?[1-9]|[12][0-9]|3[01])\s*(JAN|FEB|MAR|APR|MAY|MEI|JUN|JUL|AUG|SEP|OCT|OKT|NOV|DEC)\b/);
  if (m && chosenDate instanceof Date && !Number.isNaN(chosenDate.getTime())) {
    const day = parseInt(m[1], 10);
    const month = monthMap[m[2]];
    if (month !== undefined && (chosenDate.getMonth() !== month || chosenDate.getDate() !== day)) {
      return {
        isTsa: true,
        activeNow: false,
        note: `TSA met datumbeperking (${m[0]}) — op gekozen datum niet actief`
      };
    }
  }

  return { isTsa: true, activeNow: true, note: 'Actieve TSA-beperking' };
}

function isCtr3Zone(item, heightMeters) {
  const p = item?.p || {};
  const txt = [
    p.Name, p.Designator, p.Type, p.AirspaceType, p.Remarks, item?.label
  ].filter(Boolean).join(' ').toUpperCase();
  const hasCtr3 = /CTR\s*3|CTR3|ZONE\s*3/.test(txt) ||
    ((txt.includes('SCHIPHOL') || txt.includes('EHAM') || txt.includes('ROTTERDAM') || txt.includes('EHRD')) && txt.includes('CTR'));
  const h = Number(heightMeters);
  const within120 = !Number.isFinite(h) || h <= 0 || h <= 120;
  return hasCtr3 && within120;
}


let __uasGeoJsonCache = null;

async function loadUasZonesGeoJson() {
  if (__uasGeoJsonCache !== null) return __uasGeoJsonCache;
  try {
    const r = await fetch('uas-zones.geojson?v=71', { cache: 'no-store' });
    if (r.ok) {
      const data = await r.json();
      if (data && Array.isArray(data.features)) {
        __uasGeoJsonCache = data.features;
        return __uasGeoJsonCache;
      }
    }
  } catch (_) {}
  __uasGeoJsonCache = [];
  return __uasGeoJsonCache;
}

function pointInRing(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = ((yi > lat) !== (yj > lat)) &&
      (lon < (xj - xi) * (lat - yi) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function findMatchingUasZones(lat, lon, features) {
  if (!Array.isArray(features) || !features.length) return [];
  return features.filter(f => {
    const g = f?.geometry;
    if (!g) return false;
    if (g.type === 'Polygon' && Array.isArray(g.coordinates?.[0])) {
      return pointInRing(lon, lat, g.coordinates[0]);
    }
    if (g.type === 'MultiPolygon' && Array.isArray(g.coordinates)) {
      return g.coordinates.some(poly => Array.isArray(poly?.[0]) && pointInRing(lon, lat, poly[0]));
    }
    return false;
  });
}


function weatherCodeToIcon(code, cloudCover) {
  const c = Number(code);
  if ([95, 96, 99].includes(c)) return '⛈️';
  if ([71, 73, 75, 77, 85, 86].includes(c)) return '❄️';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(c)) return '🌧️';
  if ([51, 53, 55, 56, 57].includes(c)) return '🌦️';
  if ([45, 48].includes(c)) return '🌫️';
  if (c === 0) return '☀️';
  if (c === 1) return '🌤️';
  if (c === 2) return '⛅';
  if (c === 3) return '☁️';
  return Number(cloudCover) > 70 ? '☁️' : Number(cloudCover) > 30 ? '⛅' : '☀️';
}

function windDegToCompass(deg) {
  const dirs = ['N', 'NO', 'O', 'ZO', 'Z', 'ZW', 'W', 'NW'];
  const i = Math.round(((Number(deg) || 0) % 360) / 45) % 8;
  return dirs[i];
}

function openBuienradarModal(lat, lon, tileTime) {
  const modal = $('buienradarModal');
  const iframe = $('buienradarIframe');
  const ext = $('buienradarExternalLink');
  const titleEl = $('buienradarTitle');
  const latStr = Number(lat).toFixed(4);
  const lonStr = Number(lon).toFixed(4);
  const tLabel = tileTime ? String(tileTime) : '';
  const url = `https://www.buienradar.nl/weer/nederland/buienradar`;
  // zoom=10 voor een iets verder ingezoomde kaart rond de gekozen locatie
  // voor=1 schakelt de radar-verwachting in
  const embedUrl = `https://gadgets.buienradar.nl/gadget/zoommap/?lat=${latStr}&lng=${lonStr}&overname=2&zoom=12&naam=Locatie${tLabel ? '%20(' + encodeURIComponent(tLabel) + ')' : ''}&size=3&voor=1`;
  if (titleEl) {
    titleEl.textContent = tLabel ? `🌧️ Buienradar · vanaf ${tLabel}` : '🌧️ Buienradar';
  }
  if (iframe) iframe.src = embedUrl;
  if (ext) ext.href = url;
  if (modal) modal.hidden = false;
}

function closeBuienradarModal() {
  const modal = $('buienradarModal');
  const iframe = $('buienradarIframe');
  if (modal) modal.hidden = true;
  if (iframe) iframe.src = 'about:blank';
}

document.addEventListener('click', (e) => {
  if (e.target?.id === 'closeBuienradarBtn' || e.target?.id === 'buienradarModal') {
    closeBuienradarModal();
  }
});

function openOpenMeteoModal(lat, lon) {
  const modal = $('openMeteoModal');
  const wrap = $('openMeteoTableWrap');
  const ext = $('openMeteoExternalLink');
  const latStr = Number(lat).toFixed(4);
  const lonStr = Number(lon).toFixed(4);
  const url = `https://open-meteo.com/en/docs?latitude=${latStr}&longitude=${lonStr}&hourly=temperature_2m,precipitation,cloud_cover,wind_speed_10m,wind_speed_80m,wind_speed_120m,sunshine_duration&timezone=Europe%2FAmsterdam`;
  if (ext) ext.href = url;
  if (wrap) {
    const rows = Array.isArray(window.__lastWeatherSlice) ? window.__lastWeatherSlice : [];
    if (!rows.length) {
      wrap.innerHTML = '<p style="margin:0; font-size:13px; color:#365066;">Voer eerst een controle uit om de actuele Open-Meteo weerdata te laden.</p>';
    } else {
      wrap.innerHTML = `
        <table style="width:100%; border-collapse:collapse; font-size:12.5px; color:#18344c;">
          <thead>
            <tr style="background:#e8f2fc; text-align:left;">
              <th style="padding:7px 6px; border-bottom:1px solid #c7d9ec;">Tijd</th>
              <th style="padding:7px 6px; border-bottom:1px solid #c7d9ec;">Temp</th>
              <th style="padding:7px 6px; border-bottom:1px solid #c7d9ec;">10m</th>
              <th style="padding:7px 6px; border-bottom:1px solid #c7d9ec;">80m</th>
              <th style="padding:7px 6px; border-bottom:1px solid #c7d9ec;">120m</th>
              <th style="padding:7px 6px; border-bottom:1px solid #c7d9ec;">Neerslag</th>
              <th style="padding:7px 6px; border-bottom:1px solid #c7d9ec;">Wolk</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td style="padding:7px 6px; border-bottom:1px solid #eef3f8; font-weight:700;">${r.time}</td>
                <td style="padding:7px 6px; border-bottom:1px solid #eef3f8;">${Number(r.temp).toFixed(1)}°C</td>
                <td style="padding:7px 6px; border-bottom:1px solid #eef3f8;">${Number(r.wind20).toFixed(1)} m/s ${r.windDir}</td>
                <td style="padding:7px 6px; border-bottom:1px solid #eef3f8;">${Number(r.wind70).toFixed(1)} m/s ${r.windDir}</td>
                <td style="padding:7px 6px; border-bottom:1px solid #eef3f8;">${Number(r.wind120).toFixed(1)} m/s ${r.windDir}</td>
                <td style="padding:7px 6px; border-bottom:1px solid #eef3f8;">${Number(r.precip).toFixed(1)} mm (${r.precipProb}%)</td>
                <td style="padding:7px 6px; border-bottom:1px solid #eef3f8;">${r.clouds}%</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
  }
  if (modal) modal.hidden = false;
}

function closeOpenMeteoModal() {
  const modal = $('openMeteoModal');
  const iframe = $('openMeteoIframe');
  if (modal) modal.hidden = true;
  if (iframe) iframe.src = 'about:blank';
}

document.addEventListener('click', (e) => {
  if (e.target?.id === 'closeOpenMeteoBtn' || e.target?.id === 'openMeteoModal') {
    closeOpenMeteoModal();
  }
});


async function fetchAndRenderWeather4h(lat, lon, whenValue) {
  const strip = $('weatherStrip');
  const hint = $('weatherHint');
  if (!strip) return;

  try {
    const targetIso = whenValue || new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
    const [datePart, timePart] = String(targetIso).split('T');
    const targetHour = parseInt((timePart || '12:00').split(':')[0], 10);
    const targetKey = `${datePart}T${String(targetHour).padStart(2, '0')}:00`;

    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&hourly=temperature_2m,precipitation,precipitation_probability,cloud_cover,wind_speed_10m,wind_speed_80m,wind_speed_120m,wind_direction_10m,wind_direction_80m,wind_direction_120m,sunshine_duration,weather_code&wind_speed_unit=ms&timezone=Europe%2FAmsterdam&forecast_days=7`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('Weerdata niet beschikbaar');
    const data = await r.json();
    const h = data?.hourly;
    if (!h || !Array.isArray(h.time)) throw new Error('Ongeldige weerdata');

    let startIdx = h.time.indexOf(targetKey);
    if (startIdx === -1) startIdx = h.time.findIndex(t => t >= targetKey);
    if (startIdx === -1) startIdx = 0;

    const slice = [];
    for (let i = startIdx; i < Math.min(startIdx + 4, h.time.length); i++) {
      slice.push({
        time: h.time[i].slice(11, 16),
        temp: h.temperature_2m?.[i],
        precip: h.precipitation?.[i] ?? 0,
        precipProb: h.precipitation_probability?.[i] ?? 0,
        clouds: h.cloud_cover?.[i] ?? 0,
        windMs: h.wind_speed_10m?.[i] ?? 0,
        wind20: h.wind_speed_10m?.[i] ?? 0,
        wind70: h.wind_speed_80m?.[i] ?? h.wind_speed_10m?.[i] ?? 0,
        wind120: h.wind_speed_120m?.[i] ?? h.wind_speed_80m?.[i] ?? 0,
        windDir: windDegToCompass(h.wind_direction_10m?.[i]),
        sunMin: Math.round((h.sunshine_duration?.[i] ?? 0) / 60),
        code: h.weather_code?.[i] ?? 0
      });
    }

    if (!slice.length) return;

    strip.innerHTML = slice.map(item => `
      <div class="weather-tile">
        <div class="wt-top">
          <span class="wt-hour">${item.time}</span>
          <span class="wt-icon-temp">
            <span class="wt-icon">${weatherCodeToIcon(item.code, item.clouds)}</span>
            <span class="wt-temp">${Number(item.temp).toFixed(1)}°C</span>
          </span>
        </div>
        <div class="wt-wind-stack">
          <span>10m: ${Number(item.wind20).toFixed(1)} m/s ${item.windDir}</span>
          <span>80m: ${Number(item.wind70).toFixed(1)} m/s ${item.windDir}</span>
          <span>120m: ${Number(item.wind120).toFixed(1)} m/s ${item.windDir}</span>
        </div>
        <span class="wt-row">🌧️ ${Number(item.precip).toFixed(1)} mm (${item.precipProb}%)</span>
        <span class="wt-row">☁️ ${item.clouds}% · ☀️ ${item.sunMin} min</span>
      </div>
    `).join('');

    if (hint) {
      hint.onclick = () => openBuienradarModal(lat, lon, slice[0]?.time || '');
    }
    const omHint = $('openMeteoHint');
    if (omHint) {
      omHint.onclick = () => openOpenMeteoModal(lat, lon);
      omHint.hidden = false;
    }

    window.__lastWeatherSlice = slice;
    (function applyWindLimitToDrones() {
      const resultsEl = $('results');
      if (!resultsEl || !slice.length) return;
      const h = Number($('height')?.value) || 0;
      const layerKey = h >= 100 ? 'wind120' : (h >= 50 ? 'wind70' : 'wind20');
      const layerLabel = h >= 100 ? '120m' : (h >= 50 ? '80m' : '10m');
      const layerWind = Number(slice[0][layerKey] ?? 0);
      const windLimits = {
        'mavic 4 pro': 12.0,
        'avata 360': 10.7,
        'mini 5 pro': 10.7,
        'neo 2': 10.7,
        'neo': 8.0
      };
      const statusBannerText = (($('status')?.textContent || '') + ' ' + (resultsEl.textContent || '')).toLowerCase();
      const globalAirfieldHit = /atz\s*teuge|teuge|vliegveld|luchtvaartterrein|militair/i.test(statusBannerText);

      const cards = Array.from(resultsEl.children || []);
      cards.forEach(tile => {
        if (!tile || tile.nodeType !== 1) return;
        const text = (tile.textContent || '').toLowerCase();
        let limit = 10.7;
        for (const [k, v] of Object.entries(windLimits)) {
          if (text.includes(k)) { limit = v; break; }
        }
        const exceededByLayer = layerWind > limit;
        const exceededBySurface = Number(slice[0].wind20 ?? 0) > limit;
        const windExceeded = exceededByLayer || exceededBySurface;
        const tileAirfieldHit = /atz\s*teuge|teuge|vliegveld|luchtvaartterrein|militair/i.test(text) || globalAirfieldHit;

        if (windExceeded || tileAirfieldHit) {
          const usedWind = exceededByLayer ? layerWind : Number(slice[0].wind20 ?? 0);
          const usedLabel = exceededByLayer ? layerLabel : '10m';
          tile.classList.remove('green', 'orange', 'ok', 'warn', 'amber');
          tile.classList.add('red', 'bad', 'danger-border');
          tile.style.setProperty('border', '2.5px solid #c62828', 'important');
          tile.style.setProperty('background-color', '#ffefef', 'important');

          const statusEl = tile.querySelector('.tile-status, .status, .badge, .vliegstatus, [data-status]');
          if (statusEl) {
            if (windExceeded && tileAirfieldHit) {
              statusEl.textContent = `🔴 NIET TOEGESTAAN — WIND TE HOOG (${usedLabel}: ${usedWind.toFixed(1)} m/s) & VLIEGVELD`;
            } else if (windExceeded) {
              statusEl.textContent = `🔴 WIND TE HOOG (${usedLabel}: ${usedWind.toFixed(1)} m/s)`;
            } else {
              statusEl.textContent = `🔴 NIET TOEGESTAAN — VLIEGVELD / ATZ TEUGE`;
            }
            statusEl.style.setProperty('color', '#9b1c1c', 'important');
          }

          let warnEl = tile.querySelector('.wind-limit-warning');
          if (!warnEl) {
            warnEl = document.createElement('div');
            warnEl.className = 'wind-limit-warning';
            warnEl.style.cssText = 'margin-top:8px;padding:6px 8px;border-radius:8px;background:#c62828;color:#ffffff;font-size:11.5px;font-weight:700;line-height:1.3;';
            tile.appendChild(warnEl);
          }
          const msgs = [];
          if (windExceeded) {
            msgs.push(`Verwachte wind op ${usedLabel} (${usedWind.toFixed(1)} m/s) overschrijdt max (${limit.toFixed(1)} m/s).`);
          }
          if (tileAirfieldHit) {
            msgs.push('Zoekcirkel overlapt met vliegveld / luchtvaartterrein (o.a. ATZ Teuge) — niet vliegen zonder vrijgave.');
          }
          warnEl.textContent = '⚠️ ' + msgs.join(' ');
        }
      });
    })();
    strip.hidden = false;
    if (hint) hint.hidden = false;
  } catch (_) {
    strip.innerHTML = '';
    strip.hidden = true;
    if (hint) hint.hidden = true;
    if ($('openMeteoHint')) $('openMeteoHint').hidden = true;
  }
}


let __autoResetTimer = null;

function setCurrentDateTimeFields() {
  const iso = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const [dPart, tPart] = iso.split('T');
  const [hh, mm] = (tPart || '12:00').split(':');
  const dEl = $('whenDate');
  const hEl = $('whenHour');
  const mEl = $('whenMin');
  const wEl = $('when');
  if (dEl) dEl.value = dPart;
  if (hEl) hEl.value = hh;
  if (mEl) mEl.value = mm;
  if (wEl) wEl.value = iso;
}

function resetFormToDefaults(options = {}) {
  const silent = Boolean(options.silent);

  // 1. Aansprakelijkheid vinkje uitzetten
  const discCheck = $('disclaimerCheck') || document.querySelector('input[type="checkbox"][id*="disclaim"], #disclaimerAccepted, #disclaimCheck');
  if (discCheck) {
    discCheck.checked = false;
    discCheck.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // 2. Ingevoerd adres leegmaken
  const addrInput = $('addressInput') || $('address') || document.querySelector('input[placeholder*="adres"]');
  if (addrInput) addrInput.value = '';
  const addrText = $('addressText');
  if (addrText) addrText.textContent = '';

  // 3. Datum en tijd op actuele datum en tijd
  setCurrentDateTimeFields();

  // 4. Hoogte leegmaken
  const heightEl = $('height');
  if (heightEl) {
    heightEl.value = '';
    heightEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // 5. Zoekstraal op 1 km (1000 m) zetten
  const radiusEl = $('radius');
  if (radiusEl) {
    const opts = Array.from(radiusEl.options || []);
    const match1k = opts.find(o => String(o.value) === '1000' || /1\s*km/i.test(o.textContent || ''));
    if (match1k) {
      radiusEl.value = match1k.value;
    } else {
      radiusEl.value = '1000';
    }
    radiusEl.dispatchEvent(new Event('change', { bubbles: true }));
  }

  // 6. Actuele GPS weergeven op de kaart (direct via requestGpsLocation, met korte vertraging zodat de zoekstraal-update klaar is)
  setTimeout(() => {
    if (typeof requestGpsLocation === 'function') {
      requestGpsLocation(false);
    } else if ($('gps') && typeof $('gps').onclick === 'function') {
      $('gps').onclick();
    }
  }, 80);

  if (!silent && $('status')) {
    $('status').textContent = 'Formulier geleegd, zoekstraal op 1 km gezet en actuele GPS wordt geladen.';
  }
}

function scheduleAutoReset10Min() {
  if (__autoResetTimer) clearTimeout(__autoResetTimer);
  __autoResetTimer = setTimeout(() => {
    resetFormToDefaults({ silent: false });
    scheduleAutoReset10Min();
  }, 10 * 60 * 1000);
}

document.addEventListener('DOMContentLoaded', () => {
  const resetBtn = $('resetFormBtn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      resetFormToDefaults({ silent: false });
      scheduleAutoReset10Min();
    });
  }
  scheduleAutoReset10Min();
  ['click', 'keydown', 'touchstart'].forEach(ev => {
    document.addEventListener(ev, () => scheduleAutoReset10Min(), { passive: true });
  });
});

$('check').onclick = async () => {
  const lat = +$('lat').value, lon = +$('lon').value, h = +$('height').value;
  const heightEl = $('height');
  const discEl = $('disclaimerAccept');
  const discWrap = $('disclaimerCheckWrap');
  if (discEl && !discEl.checked) {
    if (discWrap) {
      discWrap.classList.add('input-error');
      discWrap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    discEl.focus({ preventScroll: true });
    $('status').textContent = 'Vink eerst aan dat je zelf alles controleert en DroneCheck NL niet aansprakelijk is.';
    return;
  }
  if (discWrap) discWrap.classList.remove('input-error');
  if (!heightEl.value || !(h > 0)) {
    heightEl.classList.add('input-error');
    heightEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    heightEl.focus({ preventScroll: true });
    $('status').textContent = 'Vul eerst een verplichte vlieghoogte (m) in.';
    return;
  }
  heightEl.classList.remove('input-error');
  const checkedDrones = Array.from(document.querySelectorAll('.drone-select-cb:checked'));
  if (checkedDrones.length === 0) {
    const resEl = $('results');
    const statusCard = resEl ? resEl.closest('.card, section') : null;
    if (statusCard) {
      statusCard.classList.add('input-error');
      statusCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    document.querySelectorAll('.drone-select-cb').forEach(cb => cb.classList.add('input-error'));
    document.querySelectorAll('.drone-select-wrap').forEach(w => w.classList.add('input-error'));
    $('status').textContent = 'Selecteer eerst minimaal 1 drone bij "Mijn drones (vliegstatus)".';
    return;
  }
  clearDroneSelectErrors();
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || !$('when').value) {
    $('status').textContent = 'Vul eerst een geldige locatie, datum en tijd in.';
    return;
  }
  $('check').disabled = true;
  $('status').textContent = 'Officiële kaartgegevens worden opgehaald…';

  try {
    const sets = await Promise.allSettled(layers.map(([id, label]) => fetchLayer(id, label, lat, lon)));
    const found = sets.flatMap(x => x.status === 'fulfilled' ? x.value : []);
    const failed = sets.filter(x => x.status === 'rejected').length;

    let elevation = null;
    try {
      const er = await fetch(`https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lon}`, { cache: 'no-store' });
      if (er.ok) {
        const ed = await er.json();
        if (Number.isFinite(ed.elevation?.[0])) elevation = ed.elevation[0];
      }
    } catch {}

    const radiusVal = Number($('radius')?.value) || 1000;
    let infraResult = null;
    try {
      infraResult = await checkInfrastructure(lat, lon, radiusVal);
    } catch (err) {
      infraResult = { error: err.message };
    }
    renderInfraWarning(infraResult);
    renderNotamStatus(lat, lon, $('when')?.value);
    const n2kRes = await checkNatura2000(lat, lon, radiusVal);
    renderNatura2000(n2kRes);

    const evaluated = found.map(x => ({ ...x, assessment: assess(x.p, h, elevation) }));
    const relevant = evaluated.filter(x => x.assessment.status === 'relevant');
    renderMilitaryNotice(lat, lon, radiusVal, relevant);
    renderZonesMap(lat, lon, radiusVal, relevant, infraResult);
    const unknown = evaluated.filter(x => x.assessment.status === 'unknown');
    const higher = evaluated.filter(x => x.assessment.status === 'higher');

    const onlyCtrZone3Eligible = relevant.length > 0 && relevant.every(x => {
      const txt = String(x.p.Name || x.p.Designator || x.label).toUpperCase();
      return txt.includes('SCHIPHOL') || txt.includes('EHAM') || txt.includes('ROTTERDAM') || txt.includes('EHRD');
    });

    let evaluation = {
      state: 'green',
      icon: '🟢',
      labelText: 'GEEN BEKENDE OVERLAP',
      reason: 'Geen directe hoogte-overlap in de opgehaalde LVNL-lagen. Check altijd NOTAMs.'
    };

    const daylightInfo = await fetchDaylightWindow(lat, lon, $('when')?.value);
    renderDaylightBox(daylightInfo);
    fetchAndRenderWeather4h(lat, lon, $('when')?.value);

    const chosenDateObj = daylightInfo?.chosen || ( $('when')?.value ? new Date($('when').value) : new Date() );
    const tsaEvaluations = (relevant || []).map(x => ({
      item: x,
      tsa: isDateRestrictedTsa(x, chosenDateObj),
      ctr3: isCtr3Zone(x, h)
    }));
    const inactiveTsaItems = tsaEvaluations.filter(e => e.tsa.isTsa && !e.tsa.activeNow);
    const activeBlockingRelevant = tsaEvaluations
      .filter(e => !(e.tsa.isTsa && !e.tsa.activeNow) && !e.ctr3)
      .map(e => e.item);
    const hasCtr3Only = relevant.length > 0 && activeBlockingRelevant.length === 0 && tsaEvaluations.some(e => e.ctr3);

    if (failed > 0 || unknown.length > 0) {
      evaluation = {
        state: 'orange',
        icon: '🟠',
        labelText: 'ONVOLLEDIGE CONTROLE',
        reason: failed > 0
          ? `${failed} LVNL-laag/lagen konden niet worden opgehaald.`
          : `${unknown.length} gebied(en) konden niet op hoogte worden beoordeeld.`
      };
    } else if (onlyCtrZone3Eligible) {
      const isRotterdam = relevant.some(x => /ROTTERDAM|EHRD/i.test(String(x.p.Name || x.p.Designator || x.label)));
      const ctrName = isRotterdam ? 'ROTTERDAM CTR' : 'SCHIPHOL CTR';
      evaluation = {
        state: 'orange',
        icon: '🟠',
        labelText: `${ctrName}: CHECK ZONE 3 / 4`,
        reason: 'Sinds 26 nov 2026 geldt Zone 3 (tot 120 m in Open categorie) naast Zone 4. Controleer GoDrone voor de exacte zonegrens en NOTAMs.'
      };
    } else if (activeBlockingRelevant.length > 0) {
      evaluation = {
        state: 'red',
        icon: '🔴',
        labelText: 'MOGELIJK NIET TOEGESTAAN',
        reason: `${activeBlockingRelevant.length} actief luchtvaartgebied(en) kunnen jouw vlucht raken. Controleer voorwaarden/toestemming.`
      };
    } else if (hasCtr3Only || inactiveTsaItems.length > 0) {
      const daylightOk = Boolean(daylightInfo && daylightInfo.inWindow);
      const uasFeatures = await loadUasZonesGeoJson();
      const matchedUas = findMatchingUasZones(lat, lon, uasFeatures);
      const uasNames = matchedUas.map(f => f.properties?.name || f.properties?.zone).filter(Boolean);
      const notes = [];
      if (hasCtr3Only) notes.push('CTR3 / Zone 3 tot 120 m AGL');
      if (uasNames.length) notes.push(`GeoJSON: ${uasNames.join(', ')}`);
      if (inactiveTsaItems.length > 0) {
        notes.push(`${inactiveTsaItems.length} datumgebonden TSA buiten actieve datum (bijv. 4 mei)`);
      }
      if (hasCtr3Only && daylightOk) {
        evaluation = {
          state: 'green',
          icon: '🟢',
          labelText: 'CTR3 / ZONE 3: TOEGESTAAN (TOT 120M)',
          reason: `${notes.join(' · ')} · datum & tijd binnen daglichtvenster. Controleer altijd GoDrone/Aeret voor actuele NOTAMs.`
        };
      } else {
        evaluation = {
          state: 'orange',
          icon: '🟠',
          labelText: hasCtr3Only ? 'CTR3 (TOT 120M): CHECK ZONE / NOTAM' : 'TSA BUITEN DATUM: CHECK NOTAM',
          reason: `${notes.join(' · ')}. Controleer altijd GoDrone/Aeret voor actuele NOTAMs.`
        };
      }
    }

    if (higher.length) evaluation.reason += ` ${higher.length} hogere laag/lagen liggen boven je vlucht.`;

    const hasMilAtRadius = (Number(radiusVal) > 500) && Boolean(
      Array.isArray(window.__lastMilFeatures) && window.__lastMilFeatures.length > 0
    );
    if (daylightInfo && daylightInfo.sunrise && daylightInfo.sunset && !daylightInfo.inWindow) {
      const minTxt = formatHHMM(daylightInfo.earliest);
      const maxTxt = formatHHMM(daylightInfo.latest);
      evaluation = {
        state: 'red',
        icon: '🌙',
        labelText: hasMilAtRadius ? 'MILITAIR GEBIED + BUITEN DAGLICHTVENSTER' : 'BUITEN DAGLICHTVENSTER',
        reason: hasMilAtRadius
          ? `Militair gebied/schietterrein in straal (${radiusVal} m) ÉN gekozen tijd valt buiten ${minTxt}–${maxTxt}.`
          : `Gekozen tijd valt buiten ${minTxt}–${maxTxt} (15 min voor zonsopgang t/m 15 min na zonsondergang).`
      };
    }
    renderDroneTiles(evaluation);
    if (hasMilAtRadius) {
      applyZoneRisksToDroneCards({
        hasMil: true,
        hasAir: false,
        milNames: (window.__lastMilFeatures || []).map(f => f.name).filter(Boolean),
        airNames: [],
        hasRisk: true
      });
    }

    $('details').innerHTML =
      `<p><b>LVNL: ${found.length} lagen op dit punt.</b></p>` +
      `<p>Hoogte: ${h} m AGL · Terreinhoogte: ${elevation === null ? 'niet beschikbaar' : elevation + ' m MSL'}.</p>` +
      evaluated.map(x =>
        `<p><b>${escapeHtml(x.p.Name || x.p.Designator || x.label)}</b><br>${escapeHtml(x.label)}<br>Onder: ${escapeHtml(limit(x.p, 'Lower'))} · Boven: ${escapeHtml(limit(x.p, 'Upper'))}<br><strong>${escapeHtml(x.assessment.text)}</strong></p>`
      ).join('');

    $('status').textContent = evaluation.state === 'green'
      ? 'Controle afgerond: geen bekende luchtruimoverlap in opgehaalde lagen.'
      : 'Controle afgerond met waarschuwingen of controlepunten.';
    const extRisk = evaluateExternalZoneRisks(lat, lon, radiusVal);
    const isDamSquareInactive = (nameStr) => {
      const u = String(nameStr || '').toUpperCase();
      const isDam = u.includes('DAM SQUARE') || u.includes('AMSTERDAM/DAM') || u.includes('EHTSA16A');
      if (!isDam) return false;
      const d = chosenDateObj instanceof Date && !Number.isNaN(chosenDateObj.getTime()) ? chosenDateObj : new Date();
      return !(d.getMonth() === 4 && d.getDate() === 4);
    };

    const nonCtrRelevant = (activeBlockingRelevant || []).filter(x => {
      const txt = String(x.p?.Name || x.p?.Designator || x.label || '').toUpperCase();
      const isCtrOnly = (txt.includes('CTR') && (txt.includes('SCHIPHOL') || txt.includes('EHAM') || txt.includes('ROTTERDAM') || txt.includes('EHRD')));
      if (isCtrOnly || isDamSquareInactive(txt)) return false;
      return true;
    });
    const hasHardAirspaceHit = nonCtrRelevant.length > 0;
    if (extRisk.hasMil || extRisk.hasAir || hasHardAirspaceHit) {
      const filteredExtAir = (extRisk.airNames || []).filter(n => !isDamSquareInactive(n));
      const mergedAirNames = filteredExtAir.length
        ? filteredExtAir
        : nonCtrRelevant.map(x => x.p?.Name || x.p?.Designator || x.label).filter(Boolean);
      const mergedRisk = {
        hasMil: extRisk.hasMil,
        hasAir: mergedAirNames.length > 0 || hasHardAirspaceHit,
        milNames: extRisk.milNames,
        airNames: mergedAirNames,
        hasRisk: Boolean(extRisk.hasMil || mergedAirNames.length > 0 || hasHardAirspaceHit)
      };
      applyZoneRisksToDroneCards(mergedRisk);
      $('status').textContent = extRisk.hasMil
        ? 'Controle afgerond: militair gebied of vliegveld gedetecteerd (GoDrone/NOTAM is leidend).'
        : 'Controle afgerond: luchtvaartgebied / vliegveldzone gedetecteerd (GoDrone/NOTAM is leidend).';
    } else if (evaluation.state === 'orange' && /ZONE 3/.test(evaluation.labelText)) {
      $('status').textContent = 'Controle afgerond: CTR Zone 3/4 gedetecteerd — controleer exacte grens en NOTAMs op GoDrone.';
    }
    const zCard = $('zonesMapCard');
    if (zCard) {
      const hasRedDrone = Boolean($('results')?.querySelector('.drone-tile.red, .drone-card.bad, .drone-card.red, .status.bad, .status.red')) || extRisk.hasMil || extRisk.hasAir || hasHardAirspaceHit;
      const hasOrangeCtr = !hasRedDrone && evaluation.state === 'orange';
      zCard.classList.toggle('danger-border', hasRedDrone);
      zCard.classList.toggle('warn-border', hasOrangeCtr);
      zCard.hidden = false;
      setTimeout(() => {
        zCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  } catch (e) {
    $('status').textContent = 'Controle mislukt: ' + e.message;
    renderDroneTiles({ state: 'orange', icon: '🟠', labelText: 'FOUT BIJ OPHALEN', reason: 'Geen betrouwbaar resultaat.' });
  } finally {
    $('check').disabled = false;
  }
};

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});


function getExternalMapUrls() {
  const lat = Number($('lat')?.value);
  const lon = Number($('lon')?.value);
  const valid = Number.isFinite(lat) && Number.isFinite(lon);
  const latStr = valid ? lat.toFixed(6) : '';
  const lonStr = valid ? lon.toFixed(6) : '';
  return {
    valid,
    latStr,
    lonStr,
    godrone: valid ? `https://map.godrone.nl/#loc=${encodeURIComponent(latStr)},${encodeURIComponent(lonStr)},13` : 'https://map.godrone.nl/',
    aeret: 'https://aeret.kaartviewer.nl/?@dpf_basic'
  };
}

function showCopyFeedback(text, copiedOk) {
  const btn = $('extCopyCoordsBtn');
  const note = $('extMapModalNote');
  if (btn) {
    btn.textContent = copiedOk ? '✅ Gekopieerd!' : '📋 Kopieer coördinaten';
    setTimeout(() => { btn.textContent = '📋 Kopieer coördinaten'; }, 2200);
  }
  if (note) {
    const base = note.dataset.baseText || note.textContent || '';
    note.textContent = copiedOk
      ? `✅ Gekopieerd naar klembord: ${text} — plak dit in de zoekbalk van de kaart.`
      : `Kopieer handmatig: ${text}`;
    clearTimeout(window.__extNoteTimer);
    window.__extNoteTimer = setTimeout(() => {
      if (note.dataset.baseText) note.textContent = note.dataset.baseText;
    }, 3000);
  }
}

async function copyCoordinatesText(text) {
  if (!text) return false;
  try {
    if (navigator.clipboard && window.isSecureContext && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch (_) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch (_) {
    return false;
  }
}

function updateExternalMapLinks() {
  const u = getExternalMapUrls();
  const gBtn = $('godroneLink');
  const aBtn = $('aeretLink');
  if (!u.valid) return;
  if (gBtn) gBtn.title = `Open GoDrone in pop-up (GPS: ${u.latStr}, ${u.lonStr})`;
  if (aBtn) aBtn.title = `Open Aeret in pop-up (GPS: ${u.latStr}, ${u.lonStr})`;
}

async function openExternalMapModal(kind) {
  const modal = $('extMapModal');
  const title = $('extMapModalTitle');
  const note = $('extMapModalNote');
  const frame = $('extMapFrame');
  const newTab = $('extOpenNewTab');
  if (!modal || !frame) return;

  const u = getExternalMapUrls();
  const coordsText = u.valid ? `${u.latStr}, ${u.lonStr}` : '';
  let copiedOk = false;
  if (coordsText) {
    copiedOk = await copyCoordinatesText(coordsText);
  }

  if (kind === 'godrone') {
    if (title) title.textContent = `GoDrone luchtruimkaart (${coordsText || 'geen GPS'})`;
    const baseText = coordsText
      ? `Coördinaten (${coordsText}) ${copiedOk ? 'automatisch gekopieerd' : 'klaar om te kopiëren'}. GoDrone opent op jouw GPS-locatie.`
      : 'GoDrone wordt geopend.';
    if (note) { note.dataset.baseText = baseText; note.textContent = baseText; }
    frame.src = u.godrone;
    if (newTab) newTab.href = u.godrone;
  } else {
    if (title) title.textContent = `Aeret Kaartviewer (${coordsText || 'geen GPS'})`;
    const baseText = coordsText
      ? `Coördinaten (${coordsText}) ${copiedOk ? 'automatisch gekopieerd' : 'klaar om te kopiëren'}. Plak in "RD of Lat Lon" en kies "Coördinaat".`
      : 'Gebruik de zoekbalk ("RD of Lat Lon") en kies "Coördinaat".';
    if (note) { note.dataset.baseText = baseText; note.textContent = baseText; }
    frame.src = u.aeret;
    if (newTab) newTab.href = u.aeret;
  }
  modal.hidden = false;
  if (coordsText) showCopyFeedback(coordsText, copiedOk);
}

function closeExternalMapModal() {
  const modal = $('extMapModal');
  const frame = $('extMapFrame');
  if (frame) frame.src = 'about:blank';
  if (modal) {
    modal.hidden = true;
    modal.setAttribute('hidden', '');
  }
}

document.addEventListener('click', async (e) => {
  const target = e.target instanceof Element ? e.target : null;
  if (!target) return;
  if (target.closest('#godroneLink')) {
    e.preventDefault();
    await openExternalMapModal('godrone');
    return;
  }
  if (target.closest('#aeretLink')) {
    e.preventDefault();
    await openExternalMapModal('aeret');
    return;
  }
  if (target.closest('#extCloseModalBtn')) {
    e.preventDefault();
    closeExternalMapModal();
    return;
  }
  if (target.id === 'extMapModal') {
    closeExternalMapModal();
    return;
  }
  if (target.closest('#extCopyCoordsBtn')) {
    e.preventDefault();
    const u = getExternalMapUrls();
    if (!u.valid) return;
    const txt = `${u.latStr}, ${u.lonStr}`;
    const ok = await copyCoordinatesText(txt);
    showCopyFeedback(txt, ok);
  }
});

['lat', 'lon'].forEach(id => {
  $(id)?.addEventListener('change', updateExternalMapLinks);
  $(id)?.addEventListener('input', updateExternalMapLinks);
});
setTimeout(updateExternalMapLinks, 200);


function closeDisclaimerModal() {
  const m = document.getElementById('disclaimerModal');
  if (m) {
    m.hidden = true;
    m.setAttribute('hidden', '');
    m.style.display = 'none';
  }
}

function openDisclaimerModal() {
  const m = document.getElementById('disclaimerModal');
  if (m) {
    m.hidden = false;
    m.removeAttribute('hidden');
    m.style.display = 'flex';
  }
}

function acceptDisclaimerAndCheck() {
  const cb = document.getElementById('disclaimerAccept');
  const wrap = document.getElementById('disclaimerCheckWrap');
  if (cb) {
    cb.checked = true;
    cb.dispatchEvent(new Event('change', { bubbles: true }));
  }
  if (wrap) wrap.classList.remove('input-error');
  closeDisclaimerModal();
}

document.addEventListener('click', e => {
  const t = e.target instanceof Element ? e.target : null;
  if (!t) return;
  if (t.closest('#disclaimerBtn')) {
    e.preventDefault();
    openDisclaimerModal();
    return;
  }
  if (t.closest('#closeDisclaimerModalBtn')) {
    e.preventDefault();
    e.stopPropagation();
    closeDisclaimerModal();
    return;
  }
  if (t.closest('#acceptDisclaimerModalBtn')) {
    e.preventDefault();
    e.stopPropagation();
    acceptDisclaimerAndCheck();
    return;
  }
  if (t.id === 'disclaimerModal') {
    closeDisclaimerModal();
  }
}, true);

document.getElementById('disclaimerAccept')?.addEventListener('change', () => {
  const cb = document.getElementById('disclaimerAccept');
  const wrap = document.getElementById('disclaimerCheckWrap');
  if (cb && cb.checked && wrap) wrap.classList.remove('input-error');
});




async function loadImageForCanvas(src) {
  if (!src) return null;
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawWrappedLines(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!words.length) return y;
  let line = '';
  let lines = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
      lines++;
      if (maxLines && lines >= maxLines) return y;
      line = w;
    } else {
      line = test;
    }
  }
  if (line && (!maxLines || lines < maxLines)) {
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

async function drawStaticOsmMap(lat, lon, radiusMeters, targetCtx, dx, dy, dw, dh, showZonesTint) {
  const numLat = Number(lat), numLon = Number(lon);
  if (!Number.isFinite(numLat) || !Number.isFinite(numLon)) return false;
  const r = Number(radiusMeters) || 1000;
  const zoom = r >= 4000 ? 12 : r >= 1500 ? 13 : r >= 700 ? 14 : 15;
  const n = Math.pow(2, zoom);
  const xTileF = (numLon + 180) / 360 * n;
  const latRad = numLat * Math.PI / 180;
  const yTileF = (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2 * n;
  const xTile = Math.floor(xTileF);
  const yTile = Math.floor(yTileF);
  const offX = (xTileF - xTile) * 256;
  const offY = (yTileF - yTile) * 256;

  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.rect(dx, dy, dw, dh);
  targetCtx.clip();
  targetCtx.fillStyle = '#e5eef5';
  targetCtx.fillRect(dx, dy, dw, dh);

  const cx = dx + dw / 2;
  const cy = dy + dh / 2;

  const jobs = [];
  for (let ox = -2; ox <= 2; ox++) {
    for (let oy = -2; oy <= 2; oy++) {
      const tx = xTile + ox;
      const ty = yTile + oy;
      if (tx < 0 || ty < 0 || tx >= n || ty >= n) continue;
      const px = cx - offX + ox * 256;
      const py = cy - offY + oy * 256;
      if (px + 256 < dx || px > dx + dw || py + 256 < dy || py > dy + dh) continue;
      const url = `https://tile.openstreetmap.org/${zoom}/${tx}/${ty}.png`;
      jobs.push(loadImageForCanvas(url).then(img => ({ img, px, py })));
    }
  }
  const results = await Promise.all(jobs);
  let drewAny = false;
  for (const res of results) {
    if (!res.img) continue;
    try {
      const tCan = document.createElement('canvas');
      tCan.width = 1; tCan.height = 1;
      const tCtx = tCan.getContext('2d');
      tCtx.drawImage(res.img, 0, 0, 1, 1);
      tCan.toDataURL();
      targetCtx.drawImage(res.img, res.px, res.py, 256, 256);
      drewAny = true;
    } catch (_) {}
  }

  // Approximate circle radius in pixels at this latitude & zoom
  const metersPerPx = 156543.03392 * Math.cos(latRad) / Math.pow(2, zoom);
  const radPx = Math.min(Math.max(r / metersPerPx, 24), Math.min(dw, dh) * 0.44);

  targetCtx.beginPath();
  targetCtx.arc(cx, cy, radPx, 0, Math.PI * 2);
  targetCtx.fillStyle = showZonesTint ? 'rgba(220, 38, 38, 0.14)' : 'rgba(24, 118, 220, 0.10)';
  targetCtx.fill();
  targetCtx.lineWidth = 3;
  targetCtx.strokeStyle = showZonesTint ? '#c62828' : '#1876dc';
  targetCtx.stroke();

  // Center pin
  targetCtx.fillStyle = '#1267bd';
  targetCtx.beginPath();
  targetCtx.arc(cx, cy, 7, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.lineWidth = 2.5;
  targetCtx.stroke();

  targetCtx.restore();
  return drewAny;
}

function drawLeafletTilesOntoCanvas(mapContainerEl, targetCtx, dx, dy, dw, dh) {
  if (!mapContainerEl) return false;
  const imgs = Array.from(mapContainerEl.querySelectorAll('.leaflet-tile-pane img'));
  const pane = mapContainerEl.querySelector('.leaflet-map-pane');
  const mapRect = mapContainerEl.getBoundingClientRect();
  if (!imgs.length || !mapRect.width || !mapRect.height) return false;

  const scaleX = dw / mapRect.width;
  const scaleY = dh / mapRect.height;

  let paneTx = 0, paneTy = 0;
  if (pane && pane.style.transform) {
    const m = pane.style.transform.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
    if (m) {
      paneTx = parseFloat(m[1]) || 0;
      paneTy = parseFloat(m[2]) || 0;
    }
  }

  targetCtx.save();
  targetCtx.beginPath();
  targetCtx.rect(dx, dy, dw, dh);
  targetCtx.clip();
  targetCtx.fillStyle = '#e5eef5';
  targetCtx.fillRect(dx, dy, dw, dh);

  let drewAny = false;
  for (const tile of imgs) {
    if (!tile.complete || !tile.naturalWidth) continue;
    let tx = 0, ty = 0;
    const tr = tile.style.transform || '';
    const m = tr.match(/translate3d\(([-\d.]+)px,\s*([-\d.]+)px/);
    if (m) {
      tx = parseFloat(m[1]) || 0;
      ty = parseFloat(m[2]) || 0;
    }
    const left = tx + paneTx;
    const top = ty + paneTy;
    const tw = tile.offsetWidth || 256;
    const th = tile.offsetHeight || 256;
    try {
      const tCan = document.createElement('canvas');
      tCan.width = 1; tCan.height = 1;
      const tCtx = tCan.getContext('2d');
      tCtx.drawImage(tile, 0, 0, 1, 1);
      tCan.toDataURL();
      targetCtx.drawImage(tile, dx + left * scaleX, dy + top * scaleY, tw * scaleX, th * scaleY);
      drewAny = true;
    } catch (_) {}
  }

  const cx = dx + dw * 0.5;
  const cy = dy + dh * 0.5;
  targetCtx.strokeStyle = '#1876dc';
  targetCtx.lineWidth = 3;
  targetCtx.beginPath();
  targetCtx.arc(cx, cy, Math.min(dw, dh) * 0.24, 0, Math.PI * 2);
  targetCtx.stroke();

  targetCtx.fillStyle = '#1267bd';
  targetCtx.beginPath();
  targetCtx.arc(cx, cy, 7, 0, Math.PI * 2);
  targetCtx.fill();
  targetCtx.strokeStyle = '#ffffff';
  targetCtx.lineWidth = 2.5;
  targetCtx.stroke();

  targetCtx.restore();
  return drewAny;
}

async function buildBlock1FlightCanvas(iconImg, logoImg) {
  const c = document.createElement('canvas');
  c.width = 1100;
  c.height = 980;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#1267bd';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 48px system-ui, -apple-system, sans-serif';
  ctx.fillText('📍 Mijn vlucht', 24, 52);

  const lat = ($('lat')?.value || '').trim();
  const lon = ($('lon')?.value || '').trim();
  const addr = ($('addressText')?.textContent || '').trim();
  const dateVal = ($('whenDate')?.value || '').trim();
  const hourVal = ($('whenHour')?.value || '').trim();
  const minVal = ($('whenMin')?.value || '').trim();
  const heightVal = ($('height')?.value || '').trim();
  const radiusVal = ($('radius')?.value || '1000').trim();
  const discChecked = Boolean($('disclaimerAccept')?.checked);

  ctx.fillStyle = '#f2f7fc';
  ctx.fillRect(18, 66, c.width - 36, 152);
  ctx.strokeStyle = '#cfe0f0';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 66, c.width - 36, 152);

  ctx.fillStyle = '#18344c';
  ctx.font = 'bold 32px system-ui, -apple-system, sans-serif';
  ctx.fillText(`GPS: ${lat}, ${lon} · Hoogte: ${heightVal || '-'} m · Straal: ${Number(radiusVal) >= 1000 ? (Number(radiusVal)/1000) + ' km' : radiusVal + ' m'}`, 32, 102);
  ctx.font = 'bold 29px system-ui, -apple-system, sans-serif';
  ctx.fillText(`Datum/tijd: ${dateVal} ${hourVal}:${minVal}`, 32, 138);
  ctx.font = '26px system-ui, -apple-system, sans-serif';
  drawWrappedLines(ctx, `Adres: ${addr || '-'}`, 32, 172, c.width - 64, 30, 2);

  const mapTop = 228;
  const mapH = 376;
  const mapEl = $('map');
  let drewMap = drawLeafletTilesOntoCanvas(mapEl, ctx, 18, mapTop, c.width - 36, mapH);
  if (!drewMap) {
    drewMap = await drawStaticOsmMap(lat, lon, radiusVal, ctx, 18, mapTop, c.width - 36, mapH, false);
  }
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, mapTop, c.width - 36, mapH);

  const discTop = mapTop + mapH + 10;
  const discH = 258;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(18, discTop, c.width - 36, discH);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, discTop, c.width - 36, discH);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
  ctx.fillText('⚖️ Geen aansprakelijkheid & eigen verantwoordelijkheid', 32, discTop + 34);

  ctx.fillStyle = '#18344c';
  ctx.font = '23px system-ui, -apple-system, sans-serif';
  let dy = drawWrappedLines(
    ctx,
    'DroneCheck NL is uitsluitend een hulpmiddel ter oriëntatie. De makers, ontwikkelaars en beheerders zijn niet aansprakelijk voor schade, boetes, ongevallen, letsel, privacyschendingen of gevolgschade.',
    32,
    discTop + 66,
    c.width - 64,
    27,
    3
  );
  dy = drawWrappedLines(
    ctx,
    'De piloot/exploitant blijft zelf verantwoordelijk voor: NOTAMs (GoDrone, Aeret, LVNL eAIP), CTR/UAS-zones, Natura 2000, weer/VLOS, infrastructuur, certificaten, verzekering en RDW-registratie.',
    32,
    dy + 4,
    c.width - 64,
    27,
    3
  );
  ctx.font = 'bold 23px system-ui, -apple-system, sans-serif';
  drawWrappedLines(
    ctx,
    "Kaartlagen, GPS-posities en externe API's kunnen vertraagd of onjuist zijn. Bij twijfel: niet vliegen.",
    32,
    dy + 4,
    c.width - 64,
    27,
    2
  );

  const barTop = discTop + discH + 10;
  const barH = 88;
  ctx.fillStyle = discChecked ? '#eef9f2' : '#fff6e6';
  ctx.fillRect(18, barTop, c.width - 36, barH);
  ctx.strokeStyle = discChecked ? '#198a44' : '#c58b28';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, barTop, c.width - 36, barH);

  ctx.fillStyle = discChecked ? '#166534' : '#92400e';
  ctx.font = 'bold 25px system-ui, -apple-system, sans-serif';
  drawWrappedLines(
    ctx,
    discChecked
      ? '☑ Eigen controle bevestigd — piloot is zelf verantwoordelijk (geen aansprakelijkheid DroneCheck NL)'
      : '☐ Eigen controle nog niet aangevinkt',
    32,
    barTop + 34,
    c.width - 64,
    29,
    2
  );
  return c;
}

async function buildBlock2ZonesCanvas() {
  const c = document.createElement('canvas');
  c.width = 1100;
  c.height = 980;
  const ctx = c.getContext('2d');
  const zonesCard = $('zonesMapCard');
  const isRed = zonesCard?.classList?.contains('danger-border') || Boolean($('results')?.querySelector('.drone-tile.red'));

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = isRed ? '#d32f2f' : '#1267bd';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('🗺️ Kaartweergave probleemgebieden in GPS-cirkel', 24, 50);

  const lat = ($('lat')?.value || '').trim();
  const lon = ($('lon')?.value || '').trim();
  const radiusVal = ($('radius')?.value || '1000').trim();
  const zMapEl = $('zonesMap');
  // Gebruik eerst de actuele Leaflet-tegels van zonesMap zodat zoom/uitsnede exact overeenkomt met de controle
  let drewMap = drawLeafletTilesOntoCanvas(zMapEl, ctx, 18, 66, c.width - 36, 538);
  if (!drewMap) {
    drewMap = await drawStaticOsmMap(lat, lon, radiusVal, ctx, 18, 66, c.width - 36, 538, true);
  }
  // Teken alle kaartlagen (spoor, rijkswegen, Natura 2000, luchtruim/NOTAM, GPS-cirkel, marker) exact mee
  try {
    const zMap = window.zonesMapInstance;
    if (zMap && zMapEl) {
      const mRect = zMapEl.getBoundingClientRect();
      const dx = 18, dy = 66, dw = c.width - 36, dh = 538;
      if (mRect.width > 0 && mRect.height > 0) {
        const sx = dw / mRect.width;
        const sy = dh / mRect.height;
        const toPt = (latlng) => {
          const p = zMap.latLngToContainerPoint(latlng);
          return [dx + p.x * sx, dy + p.y * sy];
        };
        ctx.save();
        ctx.beginPath();
        ctx.rect(dx, dy, dw, dh);
        ctx.clip();
        zMap.eachLayer(layer => {
          const opts = layer.options || {};
          ctx.globalAlpha = 1;
          if (typeof L !== 'undefined' && layer instanceof L.Polyline && !(layer instanceof L.Polygon)) {
            const pts = layer.getLatLngs();
            const flat = Array.isArray(pts[0]) ? pts.flat() : pts;
            if (flat.length > 1) {
              ctx.beginPath();
              flat.forEach((ll, idx) => {
                const [px, py] = toPt(ll);
                if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              });
              ctx.strokeStyle = opts.color || '#00bcd4';
              ctx.lineWidth = Math.max((opts.weight || 4) * 1.35, 5);
              ctx.globalAlpha = opts.opacity != null ? opts.opacity : 0.95;
              ctx.setLineDash(opts.dashArray ? String(opts.dashArray).split(',').map(Number).filter(n => !Number.isNaN(n)) : []);
              ctx.stroke();
            }
          } else if (typeof L !== 'undefined' && layer instanceof L.Circle) {
            const center = layer.getLatLng();
            const [cx, cy] = toPt(center);
            const rMeters = layer.getRadius();
            const edge = L.latLng(center.lat, center.lng + (rMeters / (111320 * Math.cos(center.lat * Math.PI / 180))));
            const [ex] = toPt(edge);
            const rPx = Math.abs(ex - cx);
            if (rPx > 1) {
              ctx.beginPath();
              ctx.arc(cx, cy, rPx, 0, Math.PI * 2);
              if (opts.fillOpacity > 0) {
                ctx.fillStyle = opts.fillColor || opts.color || '#1876dc';
                ctx.globalAlpha = Math.min(opts.fillOpacity * 1.4, 0.35);
                ctx.fill();
              }
              ctx.strokeStyle = opts.color || '#1876dc';
              ctx.lineWidth = Math.max((opts.weight || 2.5) * 1.2, 3);
              ctx.globalAlpha = opts.opacity != null ? opts.opacity : 0.98;
              ctx.setLineDash(opts.dashArray ? String(opts.dashArray).split(',').map(Number).filter(n => !Number.isNaN(n)) : []);
              ctx.stroke();
            }
          } else if (typeof L !== 'undefined' && layer instanceof L.Polygon) {
            const rings = layer.getLatLngs();
            const outer = Array.isArray(rings[0]?.[0]) ? rings[0][0] : (Array.isArray(rings[0]) ? rings[0] : rings);
            if (outer && outer.length > 2) {
              ctx.beginPath();
              outer.forEach((ll, idx) => {
                const [px, py] = toPt(ll);
                if (idx === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
              });
              ctx.closePath();
              if (opts.fillOpacity > 0) {
                ctx.fillStyle = opts.fillColor || opts.color || '#dc2626';
                ctx.globalAlpha = opts.fillOpacity;
                ctx.fill();
              }
              ctx.strokeStyle = opts.color || '#9b1c1c';
              ctx.lineWidth = (opts.weight || 2.5) * 1.1;
              ctx.globalAlpha = opts.opacity != null ? opts.opacity : 0.95;
              ctx.setLineDash(opts.dashArray ? String(opts.dashArray).split(',').map(Number).filter(n => !Number.isNaN(n)) : []);
              ctx.stroke();
            }
          } else if (typeof L !== 'undefined' && layer instanceof L.Marker) {
            const [mx, my] = toPt(layer.getLatLng());
            ctx.globalAlpha = 1;
            ctx.setLineDash([]);
            ctx.fillStyle = '#1267bd';
            ctx.beginPath();
            ctx.arc(mx, my, 9, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        });
        ctx.restore();
      }
    }
  } catch (_) {}
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 66, c.width - 36, 538);

  const weatherTiles = Array.from(document.querySelectorAll('#weatherStrip .weather-tile')).slice(0, 4);
  let y = 618;
  if (weatherTiles.length) {
    const gap = 12;
    const tw = (c.width - 36 - gap * 3) / 4;
    weatherTiles.forEach((wt, i) => {
      const x = 18 + i * (tw + gap);
      ctx.fillStyle = '#f4f8fc';
      ctx.fillRect(x, y, tw, 198);
      ctx.strokeStyle = '#cbd9e8';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, tw, 198);
      const lines = (wt.innerText || '').split('\n').map(s => s.trim()).filter(Boolean);
      ctx.fillStyle = '#0d4f94';
      ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
      ctx.fillText(lines[0] || '', x + 14, y + 36);
      ctx.fillStyle = '#18344c';
      ctx.font = '25px system-ui, -apple-system, sans-serif';
      let ly = y + 70;
      for (const ln of lines.slice(1, 5)) {
        ctx.fillText(ln.slice(0, 26), x + 14, ly);
        ly += 29;
      }
    });
    y += 214;
  }

  const dlText = ($('daylightBox')?.innerText || '').replace(/\s+/g, ' ').trim();
  if (dlText) {
    const isNight = /buiten daglichtvenster/i.test(dlText);
    const boxH = c.height - y - 18;
    ctx.fillStyle = isNight ? '#fef2f2' : '#eef9f2';
    ctx.fillRect(18, y, c.width - 36, boxH);
    ctx.strokeStyle = isNight ? '#fca5a5' : '#86efac';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, y, c.width - 36, boxH);
    ctx.fillStyle = isNight ? '#991b1b' : '#166534';
    ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
    drawWrappedLines(ctx, dlText, 34, y + 38, c.width - 68, 30, 3);
  }
  return c;
}

async function buildBlock3DronesCanvas() {
  const c = document.createElement('canvas');
  c.width = 1100;
  c.height = 980;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#1267bd';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 46px system-ui, -apple-system, sans-serif';
  ctx.fillText('🚦 Mijn drones (vliegstatus)', 24, 52);

  const tiles = Array.from(document.querySelectorAll('#results .drone-tile')).slice(0, 6);
  const cols = 3;
  const rows = 2;
  const gap = 14;
  const cardW = (c.width - 36 - gap * (cols - 1)) / cols;
  const cardH = (c.height - 86 - gap * (rows - 1)) / rows;

  for (let i = 0; i < tiles.length; i++) {
    const tile = tiles[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const x = 18 + col * (cardW + gap);
    const y = 70 + row * (cardH + gap);

    const isRed = tile.classList.contains('red');
    const isOrange = tile.classList.contains('orange');
    const isGreen = tile.classList.contains('green');
    const isChecked = Boolean(tile.querySelector('.drone-select-cb')?.checked);

    ctx.fillStyle = isRed ? '#ffefef' : isOrange ? '#fff6e6' : isGreen ? '#eef9f2' : '#f8fafc';
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = isRed ? '#c62828' : isOrange ? '#c58b28' : isGreen ? '#198a44' : '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, cardW, cardH);

    ctx.fillStyle = isChecked ? '#1267bd' : '#e2e8f0';
    ctx.fillRect(x + 12, y + 12, cardW - 24, 36);
    ctx.fillStyle = isChecked ? '#ffffff' : '#334155';
    ctx.font = 'bold 21px system-ui, -apple-system, sans-serif';
    ctx.fillText(isChecked ? '☑ Geselecteerd voor vlucht' : '☐ Niet geselecteerd', x + 22, y + 37);

    const imgEl = tile.querySelector('img.drone-photo');
    const imgSrc = imgEl?.getAttribute('src') || '';
    const img = await loadImageForCanvas(imgSrc);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 12, y + 56, cardW - 24, 128);
    if (img) {
      const ratio = Math.min((cardW - 44) / img.width, 114 / img.height);
      const iw = img.width * ratio;
      const ih = img.height * ratio;
      ctx.drawImage(img, x + (cardW - iw) / 2, y + 63 + (114 - ih) / 2, iw, ih);
    }

    const name = tile.querySelector('.drone-name')?.textContent?.trim() || '';
    const stText = tile.querySelector('.tile-status')?.textContent?.trim() || '';
    const reason = tile.querySelector('.tile-reason')?.textContent?.trim() || '';

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 29px system-ui, -apple-system, sans-serif';
    ctx.fillText(name.slice(0, 24), x + 14, y + 216);

    ctx.fillStyle = isRed ? '#9b1c1c' : isOrange ? '#92400e' : '#166534';
    ctx.font = 'bold 21px system-ui, -apple-system, sans-serif';
    const nextY = drawWrappedLines(ctx, stText, x + 14, y + 244, cardW - 28, 24, 3);

    ctx.fillStyle = '#334155';
    ctx.font = '21px system-ui, -apple-system, sans-serif';
    drawWrappedLines(ctx, reason, x + 14, nextY + 6, cardW - 28, 24, 5);
  }
  return c;
}

function renderFlightSummaryCanvas(title, subtitle, sections) {
  const c = document.createElement('canvas');
  c.width = 1100;
  c.height = 980;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = '#1267bd';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, c.width - 6, c.height - 6);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 44px system-ui, -apple-system, sans-serif';
  ctx.fillText('⚠️ ' + (title || 'Waarschuwingen, NOTAMs & Natura 2000'), 24, 52);

  if (subtitle) {
    ctx.fillStyle = '#0d4f94';
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    drawWrappedLines(ctx, subtitle, 24, 90, c.width - 48, 30, 2);
  }

  let y = 148;
  const list = Array.isArray(sections) ? sections : [];
  const gap = 18;
  const boxH = Math.floor((c.height - y - 24 - gap * (Math.max(list.length - 1, 0))) / Math.max(list.length, 1));
  for (const sec of list) {
    ctx.fillStyle = sec.bg || '#f8fafc';
    ctx.fillRect(18, y, c.width - 36, boxH);
    ctx.strokeStyle = sec.border || '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, y, c.width - 36, boxH);

    ctx.fillStyle = sec.titleColor || '#0f172a';
    ctx.font = 'bold 32px system-ui, -apple-system, sans-serif';
    ctx.fillText(sec.label || '', 34, y + 42);

    ctx.fillStyle = '#18344c';
    ctx.font = '27px system-ui, -apple-system, sans-serif';
    drawWrappedLines(ctx, sec.value || '', 34, y + 80, c.width - 68, 32, 6);

    y += boxH + gap;
  }
  return c;
}

async function buildBlock4WarningsCanvas() {
  let statusText = ($('status')?.textContent || '').trim();
  if (/PDF \(1x A4\) met screenshots wordt aangemaakt/i.test(statusText)) statusText = 'Controle-overzicht';
  const infraText = ($('infraWarning')?.innerText || 'Geen melding').replace(/\s+/g, ' ').trim();
  const notamText = ($('notamBox')?.innerText || 'Controleer GoDrone / Aeret / LVNL eAIP').replace(/\s+/g, ' ').trim();
  const n2kText = ($('n2kBox')?.innerText || 'Geen melding').replace(/\s+/g, ' ').trim();

  return renderFlightSummaryCanvas(
    'Waarschuwingen, NOTAMs & Natura 2000',
    statusText || 'Controle-overzicht',
    [
      {
        label: 'Infrastructuur / Rijkswegen & Spoor',
        value: infraText,
        bg: '#fff6e6',
        border: '#f0c97a',
        titleColor: '#92400e'
      },
      {
        label: 'NOTAMs (handmatige check vereist)',
        value: notamText,
        bg: '#f4f8fc',
        border: '#cbd9e8',
        titleColor: '#0d4f94'
      },
      {
        label: 'Natura 2000 & Beschermde gebieden',
        value: n2kText,
        bg: '#f2f8f3',
        border: '#b8d8be',
        titleColor: '#166534'
      }
    ]
  );
}

async function exportFlightToPdfA4() {
  const statusEl = $('status');
  const jsPdfLib = window.jspdf?.jsPDF;
  if (!jsPdfLib) {
    alert('PDF-bibliotheek (jsPDF) is nog niet geladen. Controleer je internetverbinding en probeer opnieuw.');
    return;
  }

  if (statusEl) statusEl.textContent = 'PDF (1x A4) met screenshots wordt aangemaakt…';

  try {
    const pdf = new jsPdfLib({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const margin = 4;

    // App-stijl header op de PDF (met icoon, titel, versie 1.8.6, subtitel en logo)
    const iconImg = await loadImageForCanvas('assets/app-icon.png?v=2110');
    const logoImg = await loadImageForCanvas('assets/logo.png?v=2110');

    const gridTop = (typeof window.renderReportHeaderV2110 === 'function')
      ? window.renderReportHeaderV2110(pdf, {
          pageW,
          margin,
          iconImg,
          logoImg,
          rdwNumber,
          rdwExpiry,
          certs,
          formatDateNL
        })
      : 42;
    const gridH = pageH - gridTop - margin;
    const colW = (pageW - margin * 3) / 2;
    const rowH = (gridH - margin) / 2;

    
    try {
      const zLat = Number($('lat')?.value), zLon = Number($('lon')?.value), zRad = Number($('radius')?.value) || 1000;
      if (window.zonesMapInstance && Number.isFinite(zLat) && Number.isFinite(zLon)) {
        window.zonesMapInstance.setView([zLat, zLon], window.zonesMapInstance.getZoom() || 13, { animate: false });
        window.zonesMapInstance.invalidateSize(true);
      }
    } catch (_) {}

    const [c1, c2, c3, c4] = await Promise.all([
      buildBlock1FlightCanvas(iconImg, logoImg),
      buildBlock2ZonesCanvas(),
      buildBlock3DronesCanvas(),
      buildBlock4WarningsCanvas()
    ]);

    const slots = [
      { x: margin, y: gridTop, canvas: c1 },
      { x: margin * 2 + colW, y: gridTop, canvas: c2 },
      { x: margin, y: gridTop + rowH + margin, canvas: c3 },
      { x: margin * 2 + colW, y: gridTop + rowH + margin, canvas: c4 }
    ];

    for (let idx = 0; idx < slots.length; idx++) {
      const s = slots[idx];
      const c = s.canvas;
      const pad = 0.6;
      const dw = colW - pad * 2;
      const dh = rowH - pad * 2;
      const dx = s.x + pad;
      const dy = s.y + pad;
      pdf.setDrawColor(203, 213, 225);
      pdf.rect(s.x, s.y, colW, rowH);
      try {
        pdf.addImage(c.toDataURL('image/jpeg', 0.92), 'JPEG', dx, dy, dw, dh, undefined, 'FAST');
      } catch (taintErr) {
        pdf.setFillColor(244, 248, 252);
        pdf.rect(dx, dy, dw, dh, 'F');
        pdf.setTextColor(15, 23, 42);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(9);
        pdf.text('Kaartblok kon door browser-CORS niet worden geexporteerd.', dx + 4, dy + 10);
      }
    }

    const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    const filename = `dronecheck-nl-vlucht-v2.1.10-${stamp}.pdf`;
    pdf.save(filename);

    if (statusEl) statusEl.textContent = `PDF opgeslagen in Downloads: ${filename}`;
  } catch (err) {
    if (statusEl) statusEl.textContent = 'PDF-export mislukt: ' + (err?.message || err);
  }
}


document.addEventListener('DOMContentLoaded', () => {
  const pdfBtn = $('savePdfBtn');
  if (pdfBtn) {
    pdfBtn.addEventListener('click', exportFlightToPdfA4);
  }
});
