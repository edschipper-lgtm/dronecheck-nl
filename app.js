// Gebruik de volledige app.js uit je bijlage[span_8](start_span)[span_8](end_span) en voeg onderstaande RF-integratie toe
// (of vervang de blokken refreshRfCoverage / buildBlock4WarningsCanvas / exportFlightToPdfA4)
(function initDroneCheckRfIntegration() {
  let rfCatalog = null;
  let rfRingLayer = null;

  const RF_FALLBACK_PROFILES = {
    '2.4ghz-ce': { label: '2.4 GHz (CE)', freqMhz: 2450, txDbm: 20, rxSensitivityDbm: -95 },
    '5.8ghz-ce': { label: '5.8 GHz (CE)', freqMhz: 5785, txDbm: 14, rxSensitivityDbm: -90 },
    'o4-hybrid':  { label: 'OcuSync / Video (indicatief)', freqMhz: 5180, txDbm: 20, rxSensitivityDbm: -94 }
  };

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const toRad = d => d * Math.PI / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  async function loadRfCatalog() {
    if (rfCatalog) return rfCatalog;
    try {
      const r = await fetch('rf-catalog.json', { cache: 'no-store' });
      if (r.ok) rfCatalog = await r.json();
    } catch (_) {}
    if (!rfCatalog) rfCatalog = { profiles: RF_FALLBACK_PROFILES, defaultRingRadiusM: 1500 };
    return rfCatalog;
  }

  function drawRfOverlayOnMap(lat, lon, radiusM) {
    const mapObj = window.zonesMapInstance || window.map;
    if (!mapObj || !window.L) return;
    if (rfRingLayer) {
      try { mapObj.removeLayer(rfRingLayer); } catch (_) {}
      rfRingLayer = null;
    }
    const enabled = Boolean(document.getElementById('rfToggle')?.checked);
    if (!enabled || !Number.isFinite(lat) || !Number.isFinite(lon)) return;
    rfRingLayer = L.circle([lat, lon], {
      radius: Math.max(100, Number(radiusM) || 1500),
      color: '#0284c7',
      weight: 2.5,
      dashArray: '8,6',
      fillColor: '#38bdf8',
      fillOpacity: 0.08
    }).addTo(mapObj).bindPopup('📡 RF-bereikring (indicatief)');
  }

  async function refreshRfCoverage() {
    const toggle = document.getElementById('rfToggle');
    const summaryEl = document.getElementById('rfSummary');
    const lat = Number(document.getElementById('lat')?.value);
    const lon = Number(document.getElementById('lon')?.value);
    const rxHeightM = Number(document.getElementById('height')?.value) || 80;
    const txHeightM = Number(document.getElementById('rfTxHeight')?.value) || 1.5;
    const profileKey = document.getElementById('rfProfile')?.value || '2.4ghz-ce';
    const radiusM = Number(document.getElementById('rfRadius')?.value) || 1500;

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
      result = await window.DroneCheckRF.evaluateRfLink({
        txLat: lat, txLon: lon, rxLat: lat, rxLon: lon,
        txHeightM, rxHeightM, profileKey
      }, catalog);
      result.radiusM = radiusM;
    } else {
      const prof = (catalog.profiles && catalog.profiles[profileKey]) || RF_FALLBACK_PROFILES['2.4ghz-ce'];
      const km = Math.max(radiusM, 1) / 1000;
      const fspl = 32.44 + 20 * Math.log10(km) + 20 * Math.log10(prof.freqMhz);
      const rssi = prof.txDbm - fspl;
      const margin = rssi - prof.rxSensitivityDbm;
      result = {
        profileLabel: prof.label,
        freqMhz: prof.freqMhz,
        radiusM,
        distanceM: Math.round(haversineMeters(lat, lon, lat, lon)),
        fsplDb: Number(fspl.toFixed(1)),
        marginDb: Number(margin.toFixed(1)),
        txHeightM,
        rxHeightM,
        status: margin < 5 ? 'Kritiek (indicatief)' : margin < 18 ? 'Matig (indicatief)' : 'Goed (indicatief)'
      };
    }

    window.__lastRfResult = result;
    window.DroneCheckRFState = { latest: result };
    drawRfOverlayOnMap(lat, lon, radiusM);

    if (summaryEl) {
      summaryEl.innerHTML =
        `<strong>${result.status}</strong> · ${result.profileLabel} · Ring ${result.radiusM} m · ` +
        `FSPL ${result.fsplDb} dB · Marge ${result.marginDb} dB · TX ${result.txHeightM} m / RX ${result.rxHeightM} m`;
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadRfCatalog();
    ['rfToggle', 'rfProfile', 'rfTxHeight', 'rfRadius', 'lat', 'lon', 'height'].forEach(id => {
      document.getElementById(id)?.addEventListener('change', refreshRfCoverage);
    });
    document.getElementById('check')?.addEventListener('click', () => {
      setTimeout(refreshRfCoverage, 350);
    });

    const origBuildBlock4 = window.buildBlock4WarningsCanvas;
    if (typeof origBuildBlock4 === 'function') {
      window.buildBlock4WarningsCanvas = async function patchedBlock4() {
        const canvas = await origBuildBlock4();
        const rf = window.__lastRfResult;
        if (rf && canvas) {
          const ctx = canvas.getContext('2d');
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(18, 842, canvas.width - 36, 116);
          ctx.strokeStyle = '#0284c7';
          ctx.lineWidth = 3;
          ctx.strokeRect(18, 842, canvas.width - 36, 116);
          ctx.fillStyle = '#0369a1';
          ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
          ctx.fillText(`📡 RF-ontvangst (indicatief): ${rf.status}`, 34, 882);
          ctx.fillStyle = '#0f172a';
          ctx.font = '24px system-ui, -apple-system, sans-serif';
          ctx.fillText(`${rf.profileLabel} · Ring ${rf.radiusM} m · FSPL ${rf.fsplDb} dB · Marge ${rf.marginDb} dB`, 34, 926);
        }
        return canvas;
      };
    }
  });
})();

