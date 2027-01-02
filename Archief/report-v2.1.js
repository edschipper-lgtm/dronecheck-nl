'use strict';
/**
 * DroneCheck NL v2.1 - Rapport-header (2 gelijke kolommen, alles vetgedrukt)
 */
(function () {
  function drawStatusDot(pdf, x, y, ok) {
    if (ok) {
      pdf.setFillColor(22, 163, 74);
    } else {
      pdf.setFillColor(220, 38, 38);
    }
    pdf.circle(x, y, 1.35, 'F');
  }

  window.renderReportHeaderV21 = function (pdf, opts) {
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
    pdf.text('DroneCheck NL  v2.1', margin + 20, 10.5);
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
    const textMaxW = colW - 5;

    const hasRdw = Boolean(String(rdwNumber || '').trim());
    const rdwExpFormatted = rdwExpiry && typeof formatDateNL === 'function' ? formatDateNL(rdwExpiry) : (rdwExpiry || 'geen datum');

    const filledCerts = (Array.isArray(certs) ? certs : []).filter(c =>
      Boolean((c.expiry && String(c.expiry).trim()) || (c.fileName && String(c.fileName).trim()) || (c.dataUrl && String(c.dataUrl).trim()))
    );

    // Verzamel alle regels voor gelijke verdeling over 2 kolommen
    const leftLines = [
      { text: 'RDW EXPLOITANTNUMMER ingevuld: ' + (hasRdw ? 'JA' : 'NEE'), dot: hasRdw },
      { text: 'Geldigheidsdatum: ' + rdwExpFormatted, dot: null }
    ];
    const rightLines = [];

    filledCerts.forEach((c, idx) => {
      const parts = [c.title || 'Certificaat'];
      if (c.expiry) {
        const expTxt = typeof formatDateNL === 'function' ? formatDateNL(c.expiry) : c.expiry;
        parts.push('Geldig tot: ' + expTxt);
      }
      const hasPdf = Boolean(c.fileName || c.dataUrl);
      if (hasPdf) {
        parts.push('PDF: ' + (c.fileName || 'aanwezig'));
      } else {
        parts.push('geen PDF');
      }
      const entry = { text: parts.join(' · '), dot: hasPdf };
      // Verdeel evenwichtig over linker- en rechterkolom
      if (leftLines.length <= rightLines.length) {
        leftLines.push(entry);
      } else {
        rightLines.push(entry);
      }
    });

    if (rightLines.length === 0 && leftLines.length > 2) {
      rightLines.push(leftLines.pop());
    }

    // Bereken benodigde hoogte met vetgedrukte tekst
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.8);
    const lineH = 3.5;

    function wrapEntries(entries) {
      const out = [];
      for (const e of entries) {
        const indent = e.dot !== null ? 3.5 : 0;
        const wrapped = pdf.splitTextToSize(e.text, textMaxW - indent);
        wrapped.forEach((ln, i) => {
          out.push({ text: ln, dot: i === 0 ? e.dot : null, indent });
        });
      }
      return out;
    }

    const wrappedLeft = wrapEntries(leftLines);
    const wrappedRight = wrapEntries(rightLines);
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

    // Teken linker- en rechterkolom (ALLES vetgedrukt)
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(6.8);
    pdf.setTextColor(15, 23, 42);

    wrappedLeft.forEach((ln, i) => {
      const y = barTop + 4.2 + i * lineH;
      if (ln.dot !== null) {
        drawStatusDot(pdf, leftX + 1.2, y - 0.9, ln.dot);
      }
      pdf.text(ln.text, leftX + ln.indent, y);
    });

    wrappedRight.forEach((ln, i) => {
      const y = barTop + 4.2 + i * lineH;
      if (ln.dot !== null) {
        drawStatusDot(pdf, rightX + 1.2, y - 0.9, ln.dot);
      }
      pdf.text(ln.text, rightX + ln.indent, y);
    });

    return barTop + barH + 2;
  };

  // Backwards-compatible alias
  window.renderReportHeaderV20 = window.renderReportHeaderV21;
})();
