# DroneCheck NL v1.9.2 — Patchpakket

Dit patchpakket bouwt voort op **v1.9.1** en lost de twee punten uit de laatste screenshots op:
1. **Header-tekst echt strak in 2 gelijke kolommen & vetgedrukt** (aansluitend op de twee kaarten eronder, zonder dat de certificaatregel over de blauwe lijn zakt).
   - Linkerkolom: **RDW EXPLOITANTNUMMER ingevuld: JA** (groen balletje) + **Geldigheidsdatum** (`font-weight: 800`).
   - Rechterkolom: **Certificaten** in een nette 2-koloms lijst met per certificaat een groen balletje (PDF aanwezig) of rood balletje (PDF ontbreekt).
2. **Kaartweergave probleemgebieden in GPS-cirkel gebruikt exact hetzelfde GPS-punt en dezelfde straal als 'Mijn vlucht'.**
   - In het v1.9-rapport stond 'Mijn vlucht' op Apeldoorn (`52.211512, 6.005081`), terwijl 'Kaartweergave probleemgebieden in GPS-cirkel' was verschoven richting Wilp-Achterhoek / Bussloo.
   - `syncProblemMapToFlight()` dwingt één bron van waarheid af (`flightState.lat`, `flightState.lng`, `flightState.radiusMeters`), tekent de marker + blauwe cirkel opnieuw, roept `invalidateSize(true)` aan en centreert met `fitBounds(circle.getBounds(), { padding: [24, 24] })` vóór het maken van de PDF/snapshot.

## Bestanden in dit pakket
- `README.md` — overzicht en inbouwinstructies
- `header-v1.9.2.html` — de nieuwe 2-koloms header-balk
- `patch-v1.9.2.css` — styling voor de 2 gelijke kolommen, vetgedrukte kopjes/waarden, statusballetjes en compactere 4 blokken
- `patch-v1.9.2.js` — `renderHeaderMetaV192()`, `syncProblemMapToFlight()` en `buildReportOverlaySummary()` (incl. paarse spoorlijnen en Rijkswegen/autosnelwegen)
