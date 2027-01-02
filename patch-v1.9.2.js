/**
 * DroneCheck NL v1.9.2
 * 1) 2-koloms header + certificaat-statusballetjes
 * 2) Exacte GPS-synchronisatie tussen 'Mijn vlucht' en 'Kaartweergave probleemgebieden in GPS-cirkel'
 * 3) Paarse spoorlijnen & Rijkswegen/autosnelwegen in het rapport
 */

function renderCertificatenInRapport(certificaten = []) {
  const container = document.getElementById("report-cert-list");
  if (!container) return;

  container.innerHTML = certificaten.map((cert) => {
    const heeftPdf = Boolean(cert.pdfName && String(cert.pdfName).trim());
    const dotClass = heeftPdf ? "status-dot--ok" : "status-dot--missing";
    const pdfLabel = heeftPdf ? `PDF: ${cert.pdfName}` : "PDF: niet geüpload";

    return `
      <li class="cert-item">
        <span class="status-dot ${dotClass}" aria-hidden="true"></span>
        <span><strong>${cert.naam}</strong> · Geldig tot: ${cert.geldigTot} · ${pdfLabel}</span>
      </li>
    `;
  }).join("");
}

/**
 * Dwingt af dat de probleemgebieden-kaart in het rapport EXACT dezelfde
 * GPS-coördinaat en straal gebruikt als de hoofdkaart ('Mijn vlucht').
 */
function syncProblemMapToFlight(problemMap, flightState, markerLayer, circleLayer) {
  if (!problemMap || !flightState) return;

  const lat = Number(flightState.lat);
  const lng = Number(flightState.lng);
  const radiusMeters = Number(flightState.radiusMeters || (Number(flightState.radiusKm || 1) * 1000));

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

  const center = [lat, lng];

  if (markerLayer && typeof markerLayer.setLatLng === "function") {
    markerLayer.setLatLng(center);
  }

  if (circleLayer && typeof circleLayer.setLatLng === "function") {
    circleLayer.setLatLng(center);
    circleLayer.setRadius(radiusMeters);
  }

  // Zorg dat Leaflet de exacte containergrootte opnieuw berekent vóór PDF-export
  problemMap.invalidateSize(true);

  if (circleLayer && typeof circleLayer.getBounds === "function") {
    problemMap.fitBounds(circleLayer.getBounds(), { padding: [24, 24], animate: false });
  } else {
    problemMap.setView(center, problemMap.getZoom() || 13, { animate: false });
  }
}

const REPORT_LAYER_STYLES_V192 = {
  rail: {
    color: "#7e22ce",
    weight: 5,
    opacity: 0.95
  },
  highway: {
    color: "#0284c7",
    weight: 4,
    opacity: 0.9
  }
};

function buildReportOverlaySummary(gpsCenter, radiusMeters, railGeoJson, highwayGeoJson, findIntersectingFeatures) {
  const hits = [];

  if (typeof findIntersectingFeatures === "function") {
    const railHits = findIntersectingFeatures(gpsCenter, radiusMeters, railGeoJson);
    if (railHits && railHits.length > 0) {
      hits.push({
        type: "rail",
        label: "Treinspoor",
        color: "#7e22ce",
        names: railHits.map((f) => f.properties?.name || "Spoorlijn")
      });
    }

    const highwayHits = findIntersectingFeatures(gpsCenter, radiusMeters, highwayGeoJson);
    if (highwayHits && highwayHits.length > 0) {
      hits.push({
        type: "highway",
        label: "Rijksweg / autosnelweg",
        color: "#0284c7",
        names: highwayHits.map((f) => f.properties?.ref || f.properties?.name || "Rijksweg")
      });
    }
  }

  return hits;
}
