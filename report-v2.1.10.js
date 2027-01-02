'use strict';
/**
 * DroneCheck NL v2.1.10 - Rapport-header (2 gelijke kolommen, alles vetgedrukt, document-icoon vooraan, PDF vinkje/kruisje)
 */
(function () {
  function drawDocIcon(pdf, x, y) {
    // Klein document-icoontje gecentreerd rond (x, y)
    const w = 2.0;
    const h = 2.55;
    const lx = x - w / 2;
    const ty = y - h / 2;
    const fold = 0.6;
    pdf.setFillColor(255, 255, 255);
    pdf.setDrawColor(18, 103, 189);
    pdf.setLineWidth(0.28);
    // Achtergrondrechthoek
    pdf.rect(lx, ty, w, h, 'FD');
    // Ezelsoor rechtsboven
    pdf.line(lx + w - fold, ty, lx + w - fold, ty + fold);
    pdf.line(lx + w - fold, ty + fold, lx + w, ty + fold);
    // Tekstlijntjes in document
    pdf.setLineWidth(0.22);
    pdf.line(lx + 0.35, ty + 1.05, lx + w - 0.35, ty + 1.05);
    pdf.line(lx + 0.35, ty + 1.5, lx + w - 0.35, ty + 1.5);
    pdf.line(lx + 0.35, ty + 1.95, lx + w - 0.6, ty + 1.95);
  }

  function drawCheck(pdf, x, y) {
    pdf.setDrawColor(22, 163, 74);
    pdf.setLineWidth(0.55);
    pdf.line(x - 1.1, y - 0.1, x - 0.25, y + 0.8);
    pdf.line(x - 0.25, y + 0.8, x + 1.25, y - 1.0);
  }

  function drawCross(pdf, x, y) {
    pdf.setDrawColor(220, 38, 38);
    pdf.setLineWidth(0.55);
    pdf.line(x - 0.95, y - 0.95, x + 0.95, y + 0.95);
    pdf.line(x + 0.95, y - 0.95, x - 0.95, y + 0.95);
  }

  function drawStatusIcon(pdf, x, y, ok) {
    if (ok) {
      drawCheck(pdf, x, y);
    } else {
      drawCross(pdf, x, y);
    }
  }

  window.renderReportHeaderV2110 = function (pdf, opts) {
    const {
      pageW,
      margin,
      iconImg,
      logoImg,
      rdwNumber,
      rdwExpiry,
      certs,
      formatDateNL
    } = opts;

    // Blauwe hoofdheader
    pdf.setFillColor(18, 103, 189);
    pdf.rect(0, 0, pageW, 24, 'F');

    if (iconImg) {
      try {
        const ic = document.createElement('canvas');
        ic.width = 128; ic.height = 128;
        ic.getContext('2d').drawImage(iconImg, 0, 0, 128, 128);
        pdf.addImage(ic.toDataURL('image/png'), 'PNG', margin, 3.5, 17, 17);
      } catch (_) {}
    }

    pdf.setTextColor(255, 255, 255);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(13.5);
    pdf.text('DroneCheck NL  v2.1.10', margin + 20, 10.5);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);
    pdf.text('In één oogopslag: vliegen of niet?  ·  Powered by Ed Schipper fotografie & Aerials', margin + 20, 16.5);
    const producedDate = new Date().toLocaleDateString('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' });
    pdf.text('Datum vluchtrapport: ' + producedDate, margin + 20, 21.5);

    if (logoImg) {
      try {
        const lc = document.createElement('canvas');
        lc.width = 320; lc.height = 110;
        const lctx = lc.getContext('2d');
        const r = Math.min(320 / logoImg.width, 110 / logoImg.height);
        lctx.drawImage(logoImg, (320 - logoImg.width * r) / 2, (110 - logoImg.height * r) / 2, logoImg.width * r, logoImg.height * r);
        pdf.addImage(lc.toDataURL('image/png'), 'PNG', pageW - margin - 34, 4, 34, 16);
      } catch (_) {}
    }

    // Alle tekst onder de header verdeeld in 2 gelijke kolommen en ALLES vetgedrukt
    const colW = (pageW - margin * 3) / 2;
    const leftX = margin + 2.5;
    const rightX = margin * 2 + colW + 2.5;
    const barTop = 25.5;
    const textIndent = 4.0; // ruimte voor document-icoontje; 'G' van Geldigheidsdatum exact onder 'R' van RDW
    const textMaxW = colW - 5 - textIndent;

    const hasRdw = Boolean(String(rdwNumber || '').trim());
    const rdwExpFormatted = rdwExpiry && typeof formatDateNL === 'function' ? formatDateNL(rdwExpiry) : (rdwExpiry || 'geen datum');

    const filledCerts = (Array.isArray(certs) ? certs : []).filter(c =>
      Boolean((c.expiry && String(c.expiry).trim()) || (c.fileName && String(c.fileName).trim()) || (c.dataUrl && String(c.dataUrl).trim()))
    );

    // Linkerkolom start met RDW + Geldig tot op dezelfde regel
    const leftEntries = [
      {
        text: 'RDW EXPLOITANTNUMMER ingevuld: ' + (hasRdw ? 'JA' : 'NEE') + ' · Geldig tot: ' + rdwExpFormatted,
        showDocIcon: true,
        inlinePdfStatus: null
      }
    ];
    const rightEntries = [];

    filledCerts.forEach(c => {
      const hasPdf = Boolean(c.fileName || c.dataUrl);
      const parts = [c.title || 'Certificaat'];
      if (c.expiry && String(c.expiry).trim()) {
        const expTxt = typeof formatDateNL === 'function' ? formatDateNL(c.expiry) : c.expiry;
        parts.push('Geldig tot: ' + expTxt);
      }
      parts.push('PDF');
      const entry = {
        text: parts.join(' · '),
        showDocIcon: true,
        inlinePdfStatus: hasPdf
      };
      if (/certificaat/i.test(c.title || '')) {
        leftEntries.push(entry);
      } else {
        rightEntries.push(entry);
      }
    });

    if (rightEntries.length === 0 && leftEntries.length > 2) {
      rightEntries.push(leftEntries.pop());
    }

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.8);
    const lineH = 3.5;

    function wrapEntries(entries) {
      const out = [];
      for (const e of entries) {
        const wrapped = pdf.splitTextToSize(e.text, textMaxW);
        wrapped.forEach((ln, i) => {
          const isLast = i === wrapped.length - 1;
          out.push({
            text: ln,
            showDocIcon: i === 0 ? e.showDocIcon : false,
            inlinePdfStatus: isLast ? e.inlinePdfStatus : null
          });
        });
      }
      return out;
    }

    const wrappedLeft = wrapEntries(leftEntries);
    const wrappedRight = wrapEntries(rightEntries);
    const maxRows = Math.max(wrappedLeft.length, wrappedRight.length, 2);
    const barH = Math.max(12, 4.5 + maxRows * lineH);

    // Achtergrond & kaders voor beide gelijke kolommen
    pdf.setFillColor(240, 246, 252);
    pdf.rect(margin, barTop, colW, barH, 'F');
    pdf.rect(margin * 2 + colW, barTop, colW, barH, 'F');
    pdf.setDrawColor(18, 103, 189);
    pdf.setLineWidth(0.35);
    pdf.rect(margin, barTop, colW, barH, 'S');
    pdf.rect(margin * 2 + colW, barTop, colW, barH, 'S');

    function renderColumn(lines, startX) {
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(6.8);
      lines.forEach((ln, i) => {
        const y = barTop + 4.2 + i * lineH;
        if (ln.showDocIcon) {
          drawDocIcon(pdf, startX + 1.35, y - 0.85);
        }
        pdf.setTextColor(15, 23, 42);
        pdf.text(ln.text, startX + textIndent, y);
        if (ln.inlinePdfStatus !== null) {
          const tw = pdf.getTextWidth(ln.text);
          drawStatusIcon(pdf, startX + textIndent + tw + 2.6, y - 0.85, ln.inlinePdfStatus);
        }
      });
    }

    renderColumn(wrappedLeft, leftX);
    renderColumn(wrappedRight, rightX);

    return barTop + barH + 2;
  };

  // Backwards-compatible aliases
  window.renderReportHeaderV219 = window.renderReportHeaderV2110;
  window.renderReportHeaderV218 = window.renderReportHeaderV2110;
  window.renderReportHeaderV217 = window.renderReportHeaderV2110;
  window.renderReportHeaderV216 = window.renderReportHeaderV2110;
  window.renderReportHeaderV215 = window.renderReportHeaderV2110;
  window.renderReportHeaderV214 = window.renderReportHeaderV2110;
  window.renderReportHeaderV213 = window.renderReportHeaderV2110;
  window.renderReportHeaderV212 = window.renderReportHeaderV2110;
  window.renderReportHeaderV21 = window.renderReportHeaderV2110;
  window.renderReportHeaderV20 = window.renderReportHeaderV2110;
})();
