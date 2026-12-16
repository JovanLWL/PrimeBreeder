(() => {
  'use strict';
  // Do not accept a redirect URL or arbitrary iframe parameters.
  const args = new URLSearchParams(location.hash.slice(1));
  const key = document.currentScript.dataset.mapKey;
  const origin = args.get('origin');
  const destination = args.get('destination');
  const waypoints = args.get('waypoints');
  if (!origin || !destination || location.hash.length > 8192 ||
      (waypoints && waypoints.split('|').length > 20)) return;
  const language = ['en', 'es', 'fr', 'de', 'it'].includes(args.get('language')) ?
    args.get('language') : 'en';
  document.documentElement.lang = language;
  const params = new URLSearchParams({
    key, origin, destination, mode: 'driving', language,
    units: args.get('units') === 'metric' ? 'metric' : 'imperial'
  });
  if (waypoints) params.set('waypoints', waypoints);
  const frame = document.createElement('iframe');
  frame.title = 'Google Maps';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.allowFullscreen = true;
  frame.src = 'https://www.google.com/maps/embed/v1/directions?' + params;
  // Plan time is informational only. It stays in this page's fragment and
  // is never sent to Google or used to overwrite the itinerary.
  const copy = {
    en: ['Planned drive', 'Google Maps estimates travel time separately. Your trip plan stays unchanged.'],
    es: ['Tiempo de conducción previsto', 'Google Maps calcula su propia estimación. El plan de viaje no cambia.'],
    fr: ['Temps de conduite prévu', 'Google Maps calcule sa propre estimation. Votre trajet prévu reste inchangé.'],
    it: ['Tempo di guida previsto', 'Google Maps calcola una stima separata. Il piano di viaggio non cambia.'],
    de: ['Geplante Fahrzeit', 'Google Maps schätzt die Fahrzeit separat. Deine Reiseplanung bleibt unverändert.']
  }[language];
  const note = document.createElement('header');
  const seconds = args.get('planSeconds');
  if (/^[1-9][0-9]{0,8}$/.test(seconds)) {
    const minutes = Math.round(Number(seconds) / 60);
    const label = document.createElement('strong');
    const hours = minutes >= 60 ? Math.floor(minutes / 60) + ' h ' : '';
    label.textContent = copy[0] + ' · ' + hours +
      (minutes === 0 ? '< 1' : minutes % 60) + ' min';
    note.append(label);
  }
  note.append(document.createTextNode(copy[1]));
  document.body.replaceChildren(note, frame);
})();
