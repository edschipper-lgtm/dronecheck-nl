/* === DroneCheck NL — Natura 2000 (PDOK + OSM) & RF-ring vs. zoekcirkel === */
(function attachNatura2000AndRfOverlays() {
  'use strict';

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
    const minLat = (lat - degLat).toFixed(6);
    const maxLat = (lat + degLat).toFixed(6);
    const minLon = (lon - degLon).toFixed(6);
    const maxLon = (lon + degLon).toFixed(6);

    const bbox = `${minLon},${minLat},${maxLon},${maxLat},urn:ogc:def:crs:EPSG:4326`;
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

