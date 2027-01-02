(function (global) {
  'use strict';

  const DEFAULT_PROFILES = {
    '2.4ghz-ce': { label: '2.4 GHz (CE)', freqMhz: 2450, txDbm: 20, rxSensitivityDbm: -95 },
    '5.8ghz-ce': { label: '5.8 GHz (CE)', freqMhz: 5785, txDbm: 14, rxSensitivityDbm: -90 },
    'o4-hybrid': { label: 'OcuSync / Video (indicatief)', freqMhz: 5180, txDbm: 20, rxSensitivityDbm: -94 }
  };

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function distanceMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function fsplDb(distanceM, freqMhz) {
    const km = Math.max(distanceM, 1) / 1000;
    return 32.44 + 20 * Math.log10(km) + 20 * Math.log10(freqMhz);
  }

  function fresnelRadiusMeters(distanceM, freqMhz) {
    const freqGhz = freqMhz / 1000;
    const dKm = Math.max(distanceM, 1) / 1000;
    return 8.656 * Math.sqrt(dKm / freqGhz);
  }

  async function fetchElevationMeters(lat, lon) {
    const url =
      `https://api.open-meteo.com/v1/elevation?latitude=${encodeURIComponent(lat)}` +
      `&longitude=${encodeURIComponent(lon)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const val = Array.isArray(data.elevation) ? data.elevation[0] : data.elevation;
      return typeof val === 'number' && Number.isFinite(val) ? val : null;
    } catch (_) {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  async function evaluateRfLink(params, rfCatalog) {
    const profiles = (rfCatalog && rfCatalog.profiles) || DEFAULT_PROFILES;
    const profile = profiles[params.profileKey] || Object.values(profiles)[0];

    const distM = distanceMeters(params.txLat, params.txLon, params.rxLat, params.rxLon);
    const effectiveDistM = Math.max(distM, Number(params.radiusM) || 0);
    const fspl = fsplDb(effectiveDistM, profile.freqMhz);

    const [txElev, rxElev] = await Promise.all([
      fetchElevationMeters(params.txLat, params.txLon),
      fetchElevationMeters(params.rxLat, params.rxLon)
    ]);

    const hasTerrain = txElev !== null && rxElev !== null;
    const txHeightM = Number(params.txHeightM) || 1.5;
    const rxHeightM = Number(params.rxHeightM) || 80;
    const txTotal = (txElev || 0) + txHeightM;
    const rxTotal = (rxElev || 0) + rxHeightM;
    const deltaElevM = hasTerrain ? Number((rxTotal - txTotal).toFixed(1)) : null;

    const terrainPenaltyDb =
      hasTerrain && deltaElevM < -15 ? Math.min(25, Math.abs(deltaElevM + 15) * 0.6) : 0;
    const estimatedRssiDbm = Number((profile.txDbm - fspl - terrainPenaltyDb).toFixed(1));
    const marginDb = Number((estimatedRssiDbm - profile.rxSensitivityDbm).toFixed(1));

    let status = 'Goed (indicatief)';
    if (marginDb < 5) status = 'Kritiek / kans op verlies';
    else if (marginDb < 18) status = 'Matig / let op obstakels';

    return {
      timestamp: new Date().toISOString(),
      profileKey: params.profileKey,
      profileLabel: profile.label,
      freqMhz: profile.freqMhz,
      distanceM: Math.round(distM),
      radiusM: Number(params.radiusM) || 1500,
      fresnelMidM: Number(fresnelRadiusMeters(effectiveDistM, profile.freqMhz).toFixed(1)),
      fsplDb: Number(fspl.toFixed(1)),
      estimatedRssiDbm,
      marginDb,
      terrainAvailable: hasTerrain,
      txElevM: txElev,
      rxElevM: rxElev,
      txHeightM,
      rxHeightM,
      status
    };
  }

  function buildCoverageGeoJson(txLat, txLon, radiusM, steps) {
    const n = steps || 64;
    const coords = [];
    const R = 6371000;
    const angDist = (Number(radiusM) || 1500) / R;
    const lat1 = toRad(txLat);
    const lon1 = toRad(txLon);

    for (let i = 0; i <= n; i++) {
      const brng = (i / n) * 2 * Math.PI;
      const lat2 = Math.asin(
        Math.sin(lat1) * Math.cos(angDist) +
          Math.cos(lat1) * Math.sin(angDist) * Math.cos(brng)
      );
      const lon2 =
        lon1 +
        Math.atan2(
          Math.sin(brng) * Math.sin(angDist) * Math.cos(lat1),
          Math.cos(angDist) - Math.sin(lat1) * Math.sin(lat2)
        );
      coords.push([(lon2 * 180) / Math.PI, (lat2 * 180) / Math.PI]);
    }

    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { layer: 'rf-indicative-ring', radiusM: Number(radiusM) || 1500 },
          geometry: { type: 'Polygon', coordinates: [coords] }
        }
      ]
    };
  }

  global.DroneCheckRF = {
    DEFAULT_PROFILES,
    evaluateRfLink,
    buildCoverageGeoJson
  };
})(window);

