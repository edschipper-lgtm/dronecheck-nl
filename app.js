'use strict';
const $ = id => document.getElementById(id);
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

function defaultIcon(name, cls) {
  const n = String(name || '').toLowerCase();
  if (n.includes('avata') || n.includes('fpv')) return '🏎️';
  if (n.includes('mini') || n.includes('neo') || n.includes('flip') || cls === 'C0') return '🛸';
  return '🚁';
}

let drones;
try { drones = JSON.parse(localStorage.getItem('dronecheck_drones') || 'null'); } catch {}
if (!Array.isArray(drones)) {
  drones = [
    { name: 'DJI Mavic 4 Pro', cls: 'C2', icon: '🚁' },
    { name: 'DJI Avata 360', cls: 'C1', icon: '🏎️' },
    { name: 'DJI Mini 5 Pro', cls: 'C0', icon: '🛸' },
    { name: 'DJI Neo 2', cls: 'C0', icon: '🛸' },
    { name: 'DJI Neo', cls: 'C0', icon: '🛸' }
  ];
}

function save() { localStorage.setItem('dronecheck_drones', JSON.stringify(drones)); }

function renderManageList() {
  const list = $('manageList');
  if (!list) return;
  list.innerHTML = drones.map((d, i) => {
    const ic = d.icon || defaultIcon(d.name, d.cls);
    return `<div class="modal-item">
      <div class="modal-item-info">
        <span style="font-size:22px">${escapeHtml(ic)}</span>
        <div>
          <b>${escapeHtml(d.name)}</b><br>
          <small>Klasse ${escapeHtml(d.cls || 'Onbekend')}</small>
        </div>
      </div>
      <button class="danger" type="button" data-remove="${i}">Verwijderen</button>
    </div>`;
  }).join('') || '<p class="muted">Geen drones in je lijst.</p>';

  list.querySelectorAll('[data-remove]').forEach(b => {
    b.onclick = () => {
      drones.splice(+b.dataset.remove, 1);
      save();
      renderManageList();
      renderDroneTiles();
      reset();
    };
  });
}

function renderDroneTiles(evaluation = null) {
  const res = $('results');
  if (!res) return;
  if (!drones.length) {
    res.innerHTML = '<p class="muted">Voeg eerst een drone toe via "Drones beheren".</p>';
    return;
  }
  res.innerHTML = drones.map(d => {
    const ic = d.icon || defaultIcon(d.name, d.cls);
    const state = evaluation ? evaluation.state : '';
    const dot = evaluation ? evaluation.icon : '⏳';
    const labelText = evaluation ? evaluation.labelText : 'NOG NIET GECONTROLEERD';
    const reason = evaluation ? evaluation.reason : 'Klik op "Controleer mijn drones" voor een check.';
    return `<article class="drone-tile ${state}">
      <div class="tile-header">
        <div class="drone-icon">${escapeHtml(ic)}</div>
        <div class="drone-meta">
          <div class="drone-name">${escapeHtml(d.name)}</div>
          <span class="drone-class">${escapeHtml(d.cls || 'Onbekend')}</span>
        </div>
      </div>
      <div class="tile-status">${dot} ${escapeHtml(labelText)}</div>
      <p class="tile-reason">${escapeHtml(reason)}</p>
    </article>`;
  }).join('');
}

function reset() {
  $('status').textContent = 'Gegevens gewijzigd. Controleer opnieuw.';
  renderDroneTiles(null);
  $('details').textContent = 'Voer de controle opnieuw uit.';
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
['when', 'height'].forEach(id => $(id).addEventListener('change', reset));
$('when').value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

$('gps').onclick = () => navigator.geolocation?.getCurrentPosition(p => {
  $('lat').value = p.coords.latitude.toFixed(6);
  $('lon').value = p.coords.longitude.toFixed(6);
  $('lat').dispatchEvent(new Event('change'));
  reset();
  updateAddress();
}, () => alert('GPS-locatie niet beschikbaar. Kies handmatig een locatie.'), { enableHighAccuracy: true });

// Pop-up beheer
const modal = $('manageModal');
$('openManageModal').onclick = () => { renderManageList(); modal.hidden = false; };
$('closeManageModal').onclick = () => { modal.hidden = true; };
modal.addEventListener('click', e => { if (e.target === modal) modal.hidden = true; });

$('add').onclick = () => {
  const n = $('name').value.trim();
  if (!n) return;
  drones.push({ name: n, cls: $('class').value, icon: $('iconSelect').value });
  $('name').value = '';
  save();
  renderManageList();
  renderDroneTiles();
  reset();
};

// Aeret & GoDrone panelen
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

renderDroneTiles();
updateAddress();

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
    returnGeometry: 'false'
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

$('check').onclick = async () => {
  const lat = +$('lat').value, lon = +$('lon').value, h = +$('height').value;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180 || !(h > 0) || !$('when').value) {
    $('status').textContent = 'Vul eerst een geldige locatie, datum, tijd en hoogte in.';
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

    const evaluated = found.map(x => ({ ...x, assessment: assess(x.p, h, elevation) }));
    const relevant = evaluated.filter(x => x.assessment.status === 'relevant');
    const unknown = evaluated.filter(x => x.assessment.status === 'unknown');
    const higher = evaluated.filter(x => x.assessment.status === 'higher');

    const onlySchipholCtr = relevant.length > 0 && relevant.every(x =>
      String(x.p.Name || x.p.Designator || x.label).toUpperCase().includes('SCHIPHOL') ||
      String(x.p.Name || x.p.Designator || x.label).toUpperCase().includes('EHAM')
    );

    let evaluation = {
      state: 'green',
      icon: '🟢',
      labelText: 'GEEN BEKENDE OVERLAP',
      reason: 'Geen directe hoogte-overlap in de opgehaalde LVNL-lagen. Check altijd NOTAMs.'
    };

    if (failed > 0 || unknown.length > 0) {
      evaluation = {
        state: 'orange',
        icon: '🟠',
        labelText: 'ONVOLLEDIGE CONTROLE',
        reason: failed > 0
          ? `${failed} LVNL-laag/lagen konden niet worden opgehaald.`
          : `${unknown.length} gebied(en) konden niet op hoogte worden beoordeeld.`
      };
    } else if (onlySchipholCtr) {
      evaluation = {
        state: 'orange',
        icon: '🟠',
        labelText: 'SCHIPHOL CTR: CHECK ZONE 3',
        reason: 'Sinds 26 nov 2026 mag je in Zone 3 (ca. >5 km van Schiphol) vliegen in de Open categorie. Controleer GoDrone voor de exacte zonegrens.'
      };
    } else if (relevant.length > 0) {
      evaluation = {
        state: 'red',
        icon: '🔴',
        labelText: 'MOGELIJK NIET TOEGESTAAN',
        reason: `${relevant.length} luchtvaartgebied(en) kunnen jouw vlucht raken. Controleer voorwaarden/toestemming.`
      };
    }

    if (higher.length) evaluation.reason += ` ${higher.length} hogere laag/lagen liggen boven je vlucht.`;

    renderDroneTiles(evaluation);

    $('details').innerHTML =
      `<p><b>LVNL: ${found.length} lagen op dit punt.</b></p>` +
      `<p>Hoogte: ${h} m AGL · Terreinhoogte: ${elevation === null ? 'niet beschikbaar' : elevation + ' m MSL'}.</p>` +
      evaluated.map(x =>
        `<p><b>${escapeHtml(x.p.Name || x.p.Designator || x.label)}</b><br>${escapeHtml(x.label)}<br>Onder: ${escapeHtml(limit(x.p, 'Lower'))} · Boven: ${escapeHtml(limit(x.p, 'Upper'))}<br><strong>${escapeHtml(x.assessment.text)}</strong></p>`
      ).join('');

    $('status').textContent = evaluation.state === 'green'
      ? 'Controle afgerond: geen bekende luchtruimoverlap in opgehaalde lagen.'
      : 'Controle afgerond met waarschuwingen of controlepunten.';
  } catch (e) {
    $('status').textContent = 'Controle mislukt: ' + e.message;
    renderDroneTiles({ state: 'orange', icon: '🟠', labelText: 'FOUT BIJ OPHALEN', reason: 'Geen betrouwbaar resultaat.' });
  } finally {
    $('check').disabled = false;
  }
};

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
