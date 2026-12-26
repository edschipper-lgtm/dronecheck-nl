(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  if (!window.L) return;
  const coords = () => [Number($('lat').value), Number($('lon').value)];
  const map = L.map('map').setView(coords(), 11);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);
  const pin = L.marker(coords(), { draggable: true }).addTo(map).bindPopup('Gekozen vliegplek');
  const circle = L.circle(coords(), { radius: 5000, color: '#1876dc', weight: 2, fillOpacity: 0.10 }).addTo(map);
  let gpsPin = null;

  function updateMap(fit = false) {
    const c = coords();
    if (!c.every(Number.isFinite) || Math.abs(c[0]) > 90 || Math.abs(c[1]) > 180) return;
    pin.setLatLng(c);
    circle.setLatLng(c).setRadius(Number($('radius').value));
    if (fit) map.fitBounds(circle.getBounds(), { padding: [16, 16] });
  }

  function choose(c) {
    $('lat').value = c.lat.toFixed(6);
    $('lon').value = c.lng.toFixed(6);
    $('lat').dispatchEvent(new Event('change'));
    updateMap();
  }

  map.on('click', e => choose(e.latlng));
  pin.on('dragend', () => choose(pin.getLatLng()));
  ['lat', 'lon'].forEach(id => $(id).addEventListener('change', () => updateMap()));
  $('radius').onchange = () => {
    updateMap(true);
    $('status').textContent = 'Zoekstraal aangepast. Controleer opnieuw.';
    $('results').innerHTML = '';
  };
  $('fit').onclick = () => updateMap(true);
  $('gps').addEventListener('click', () => {
    navigator.geolocation?.getCurrentPosition(p => {
      const c = [p.coords.latitude, p.coords.longitude];
      if (gpsPin) gpsPin.setLatLng(c);
      else gpsPin = L.circleMarker(c, { radius: 8, color: '#136f43', fillColor: '#31bb75', fillOpacity: 1 }).addTo(map).bindPopup('Mijn GPS-positie');
      setTimeout(() => updateMap(true), 100);
    }, () => {}, { enableHighAccuracy: true });
  });

  updateMap(true);
})();
