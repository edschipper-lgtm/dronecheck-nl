'use strict';
/**
 * DroneCheck NL v2.0 - Rapport-header (2 gelijke kolommen) & kaartexport
 */
(function () {
  function drawStatusDot(pdf, x, y, ok) {
    if (ok) {
      pdf.setFillColor(22, 163, 74);
    } else {
      pdf.setFillColor(220, 38, 38);
    }
    pdf.circle(x, y, 1.4, 'F');
  }

  window.renderReportHeaderV20 = function (pdf, opts) {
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
    pdf.text('DroneCheck NL  v2.0', margin + 20, 10.5);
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

    // 2 gelijke kolommen onder de header (exact aansluitend op de 2-koloms kaarten)
    const colGap = margin * 2;
    const colW = (pageW - margin * 3) / 2;
    const barTop = 25;
    const filledCerts = (Array.isArray(certs) ? certs : []).filter(c =>
      Boolean((c.expiry && String(c.expiry).trim()) || (c.fileName && String(c.fileName).trim()) || (c.dataUrl && String(c.dataUrl).trim()))
    );
    const certRows = Math.max(1, Math.ceil(filledCerts.length / 2));
    const barH = Math.max(12, 6 + certRows * 4.2);

    pdf.setFillColor(240, 246, 252);
    pdf.rect(margin, barTop, colW, barH, 'F');
    pdf.rect(margin * 2 + colW, barTop, colW, barH, 'F');
    pdf.setDrawColor(18, 103, 189);
    pdf.setLineWidth(0.35);
    pdf.rect(margin, barTop, colW, barH, 'S');
    pdf.rect(margin * 2 + colW, barTop, colW, barH, 'S');

    // Kolom 1: RDW
    const hasRdw = Boolean(String(rdwNumber || '').trim());
    const rdwExpFormatted = rdwExpiry && typeof formatDateNL === 'function' ? formatDateNL(rdwExpiry) : (rdwExpiry || 'geen datum');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.6);
    pdf.setTextColor(15, 23, 42);
    const rdwLabel = 'RDW EXPLOITANTNUMMER ingevuld: ' + (hasRdw ? 'JA' : 'NEE');
    pdf.text(rdwLabel, margin + 2.5, barTop + 5.2);
    drawStatusDot(pdf, margin + 2.5 + pdf.getTextWidth(rdwLabel) + 2.5, barTop + 4.3, hasRdw);
    pdf.text('Geldigheidsdatum: ' + rdwExpFormatted, margin + 2.5, barTop + 9.8);

    // Kolom 2: Certificaten (2 subkolommen binnen kolom 2)
    const rightX = margin * 2 + colW + 2.5;
    const subW = (colW - 6) / 2;
    pdf.setFontSize(6.2);
    filledCerts.slice(0, 6).forEach((c, i) => {
      const colIdx = i % 2;
      const rowIdx = Math.floor(i / 2);
      const x = rightX + colIdx * (subW + 1.5);
      const y = barTop + 4.8 + rowIdx * 4.2;
      const hasPdf = Boolean(c.fileName || c.dataUrl);
      drawStatusDot(pdf, x + 1.2, y - 0.9, hasPdf);
      const expTxt = c.expiry && typeof formatDateNL === 'function' ? formatDateNL(c.expiry) : (c.expiry || '-');
      const line = `${c.title || 'Cert'} (${expTxt}) ${hasPdf ? 'PDF' : 'geen PDF'}`;
      const clipped = pdf.splitTextToSize(line, subW - 4)[0] || line;
      pdf.text(clipped, x + 3.5, y);
    });

    return barTop + barH + 2;
  };
})();
