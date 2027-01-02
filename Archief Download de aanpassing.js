// DroneCheck NL layout update. Voeg dit script toe NA app.js.
(function () {
  function reorder() {
    const main = document.querySelector('main');
    if (!main) return;
    const cards = Array.from(main.querySelectorAll(':scope > section.card'));
    const byHeading = pattern => cards.find(card => pattern.test(card.querySelector('h2')?.textContent || ''));
    const location = byHeading(/Kies je vlieglocatie/i);
    const weather = byHeading(/Weer op de vlieglocatie|Weer op je vlieglocatie/i);
    const check = byHeading(/Controleer mijn vlieglocatie/i);
    const godrone = byHeading(/GoDrone, Aeret en NOTAM|Controleer in GoDrone/i);
    const screenshot = byHeading(/Screenshot uitleggen/i);
    const drones = byHeading(/Mijn drones/i);
    const desired = [location, weather, check, godrone, screenshot];
    // Verplaats uitsluitend bestaande secties; listeners en gegevens blijven behouden.
    desired.filter(Boolean).forEach(section => main.appendChild(section));
    if (drones) main.appendChild(drones);
    // Houd veiligheidswaarschuwing boven de droneprofielen.
    const warnings = cards.filter(card => !card.querySelector('h2') && /Geen vliegtoestemming/i.test(card.textContent));
    warnings.forEach(card => { if (drones) main.insertBefore(card, drones); else main.appendChild(card); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', reorder);
  else reorder();
})();
