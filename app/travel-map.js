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
  document.body.replaceChildren(frame);
})();
