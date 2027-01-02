(async function () {
  const res = await fetch('site-content.json');
  const config = await res.json();

  const disclaimerText = document.getElementById('disclaimerText');
  const ackCheckbox = document.getElementById('ackCheckbox');
  const checkBtn = document.getElementById('checkBtn');
  const gpsBtn = document.getElementById('gpsBtn');
  const statusCard = document.getElementById('statusCard');
  const verdictBadge = document.getElementById('verdictBadge');
  const metaInfo = document.getElementById('metaInfo');
  const windGrid = document.getElementById('windGrid');
  const airspaceList = document.getElementById('airspaceList');

  disclaimerText.textContent = config.disclaimer.text;
  ackCheckbox.addEventListener('change', () => {
    checkBtn.disabled = !ackCheckbox.checked;
  });

  gpsBtn.addEventListener('click', () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      document.getElementById('latInput').value = pos.coords.latitude.toFixed(4);
      document.getElementById('lonInput').value = pos.coords.longitude.toFixed(4);
    });
  });

  function pointInRing(pt, ring) {
    const [x, y] = pt;
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1];
      const xj = ring[j][0], yj = ring[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-12) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function pointInFeature(pt, feature) {
    const geom = feature.geometry;
    if (!geom) return false;
    if (geom.type === 'Polygon') {
      return pointInRing(pt, geom.coordinates[0]);
    }
    if (geom.type === 'MultiPolygon') {
      return geom.coordinates.some((poly) => pointInRing(pt, poly[0]));
    }
    return false;
  }

  async function loadLayer(url) {
    try {
      const r = await fetch(url);
      if (!r.ok) return [];
      const gj = await r.json();
      return gj.features || [];
    } catch {
      return [];
    }
  }

  checkBtn.addEventListener('click', async () => {
    const droneKey = document.getElementById('droneSelect').value;
    const drone = config.drones[droneKey];
    const lat = parseFloat(document.getElementById('latInput').value);
    const lon = parseFloat(document.getElementById('lonInput').value);

    const windUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=wind_speed_10m,wind_speed_80m,wind_speed_120m&wind_speed_unit=ms&timezone=Europe%2FAmsterdam`;
    let winds = { 10: null, 80: null, 120: null };
    try {
      const wRes = await fetch(windUrl);
      if (wRes.ok) {
        const wJson = await wRes.json();
        winds = {
          10: wJson.current?.wind_speed_10m ?? null,
          80: wJson.current?.wind_speed_80m ?? null,
          120: wJson.current?.wind_speed_120m ?? null
        };
      }
    } catch {}

    const [n2k, mil, ctr] = await Promise.all([
      loadLayer(config.layers.natura2000),
      loadLayer(config.layers.military),
      loadLayer(config.layers.airports)
    ]);

    const pt = [lon, lat];
    const hits = [
      ...n2k.filter((f) => pointInFeature(pt, f)).map((f) => `Natura 2000: ${f.properties?.name || 'gebied'}`),
      ...mil.filter((f) => pointInFeature(pt, f)).map((f) => `Militair: ${f.properties?.name || 'zone'}`),
      ...ctr.filter((f) => pointInFeature(pt, f)).map((f) => `CTR / UAS: ${f.properties?.name || 'luchtruim'}`)
    ];

    const maxWind = Math.max(...Object.values(winds).filter((v) => typeof v === 'number'), 0);
    const windOk = maxWind <= drone.maxWindMs;
    const clear = windOk && hits.length === 0;

    statusCard.hidden = false;
    verdictBadge.textContent = clear ? 'VLIEGEN (VOORLOPIG OK)' : 'LET OP / NIET VLIEGEN';
    verdictBadge.className = `verdict ${clear ? 'ok' : 'warn'}`;
    metaInfo.textContent = `${drone.name} · Limiet ${drone.maxWindMs} m/s · ${lat.toFixed(4)}, ${lon.toFixed(4)}`;

    windGrid.innerHTML = [10, 80, 120].map((h) => {
      const val = winds[h];
      const label = typeof val === 'number' ? `${val.toFixed(1)} m/s` : 'n.v.t.';
      return `<div class="wind-tile"><strong>${h}m hoogte</strong><div>${label}</div></div>`;
    }).join('');

    airspaceList.innerHTML = hits.length
      ? hits.map((h) => `<div class="airspace-item">${h}</div>`).join('')
      : `<div class="airspace-item">Geen lokale GeoJSON-treffers gevonden. Controleer altijd GoDrone &amp; Aeret voor live NOTAMs.</div>`;
  });
})();
