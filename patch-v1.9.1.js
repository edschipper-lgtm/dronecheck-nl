/**
 * DroneCheck NL v1.9.1 - Certificaten & Kaart-/Raakgebieden Patch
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
 * Zelfde laagdefinitie (spoorrails + rijkswegen) voor web-app en rapport.
 * Gebruik bij de rapportkaart: L.map(el, { preferCanvas: true, ... })
 */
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

const REPORT_LAYER_STYLES_V191 = {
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
