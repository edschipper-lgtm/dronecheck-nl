'use strict';
const $ = id => document.getElementById(id);
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

let drones;
try { drones = JSON.parse(localStorage.getItem('dronecheck_drones') || 'null'); } catch {}
if (!Array.isArray(drones)) {
  drones = [
    { name: 'DJI Mavic 4 Pro', cls: 'C2' },
    { name: 'DJI Avata 360', cls: 'C1' },
    { name: 'DJI Mini 5 Pro', cls: 'C0' },
    { name: 'DJI Neo 2', cls: 'C0' },
    { name: 'DJI Neo', cls: 'C0' }
  ];
}

function save() { localStorage.setItem('dronecheck_drones', JSON.stringify(drones)); }

function render() {
  $('manage').innerHTML = drones.map((d, i) =>
    `<p>${escapeHtml(d.name)} · ${escapeHtml(d.cls || 'Onbekend')} <button data-remove="${i}">Verwijderen</button></p>`
  ).join('');
  document.querySelectorAll('[data-remove]').forEach(b => {
    b.onclick = () => { drones.splice(+b.dataset.remove, 1); save(); render(); reset(); };
  });
}

function reset() {
  $('status').textContent = 'Gegevens gewijzigd. Controleer opnieuw.';
  $('results').innerHTML = '';
  $('details').textContent = 'Voer de controle opnieuw uit.';
}

['lat', 'lon', 'when', 'height'].forEach(id => $(id).addEventListener('change', reset));
$('when').value = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16);

$('gps').onclick = () => navigator.geolocation?.getCurrentPosition(p => {
  $('lat').value = p.coords.latitude.toFixed(6);
  $('lon').value = p.coords.longitude.toFixed(6);
  $('lat').dispatchEvent(new Event('change'));
  reset();
}, () => alert('GPS-locatie niet beschikbaar. Kies handmatig een locatie.'), { enableHighAccuracy: true });

$('add').onclick = () => {
  const n = $('name').value.trim();
  if (!n) return;
  drones.push({ name: n, cls: $('class').value });
  $('name').value = '';
  save();
  render();
  reset();
};

const showAeret = $('showAeret');
const hideAeret = $('hideAeret');
const aeretPanel = $('aeretPanel');
const aeretFrame = $('aeretFrame');
if (showAeret && aeretPanel && aeretFrame) {
  showAeret.onclick = () => {
    if (!aeretFrame.src) aeretFrame.src = 'https://aeret.kaartviewer.nl/?@dpf_basic';
    aeretPanel.hidden = false;
  };
}
if (hideAeret && aeretPanel) {
  hideAeret.onclick = () => { aeretPanel.hidden = true; };
}

render();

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
  $('results').innerHTML = '';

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

    let state = 'green';
    let icon = '🟢';
    let labelText = 'GEEN BEKENDE OVERLAP (CONTROLEER NOTAMs)';
    let reason = 'Geen directe hoogte-overlap gevonden in de opgehaalde LVNL-lagen.';

    if (failed > 0 || unknown.length > 0) {
      state = 'orange';
      icon = '🟠';
      labelText = 'ONVOLLEDIGE CONTROLE';
      reason = failed > 0
        ? `${failed} LVNL-laag/lagen konden niet worden opgehaald.`
        : `${unknown.length} gebied(en) konden niet op hoogte worden beoordeeld.`;
    } else if (relevant.length > 0) {
      state = 'red';
      icon = '🔴';
      labelText = 'MOGELIJK NIET TOEGESTAAN';
      reason = `${relevant.length} luchtvaartgebied(en) kunnen jouw vlucht raken. Controleer voorwaarden/toestemming.`;
    }

    if (higher.length) reason += ` ${higher.length} hogere laag/lagen lijken boven je vlucht te liggen.`;
    reason += ' Check altijd actuele NOTAMs in GoDrone/Aeret.';

    $('results').innerHTML = drones.map(d =>
      `<div class="row ${state}"><span class="dot">${icon}</span> <b>${escapeHtml(d.name)} (${escapeHtml(d.cls || 'Onbekend')})</b><br><strong>${labelText}</strong><p>${escapeHtml(reason)}</p></div>`
    ).join('') || '<p>Voeg eerst een drone toe.</p>';

    $('details').innerHTML =
      `<p><b>LVNL: ${found.length} lagen op dit punt.</b></p>` +
      `<p>Hoogte: ${h} m AGL · Terreinhoogte: ${elevation === null ? 'niet beschikbaar' : elevation + ' m MSL'}.</p>` +
      evaluated.map(x =>
        `<p><b>${escapeHtml(x.p.Name || x.p.Designator || x.label)}</b><br>${escapeHtml(x.label)}<br>Onder: ${escapeHtml(limit(x.p, 'Lower'))} · Boven: ${escapeHtml(limit(x.p, 'Upper'))}<br><strong>${escapeHtml(x.assessment.text)}</strong></p>`
      ).join('');

    $('status').textContent = state === 'green'
      ? 'Controle afgerond: geen bekende luchtruimoverlap in opgehaalde lagen.'
      : 'Controle afgerond met waarschuwingen of ontbrekende data.';
  } catch (e) {
    $('status').textContent = 'Controle mislukt: ' + e.message;
    $('results').innerHTML = '<div class="row orange">🟠 Geen betrouwbaar resultaat.</div>';
  } finally {
    $('check').disabled = false;
  }
};

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
