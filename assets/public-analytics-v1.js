(() => {
  'use strict';
  const id = 'G-0JHMXV638L';
  const key = 'pb-analytics-consent-v1';
  const labels = {
    en: ['Analytics settings', 'Allow Google Analytics to measure site visits and clicks on registration and Google Play?', 'Allow', 'Decline'],
    de: ['Analyse-Einstellungen', 'Google Analytics für Websitebesuche und Klicks auf Registrierung und Google Play erlauben?', 'Erlauben', 'Ablehnen'],
    es: ['Ajustes de analítica', '¿Permitir que Google Analytics mida las visitas y los clics de registro y Google Play?', 'Permitir', 'Rechazar'],
    fr: ['Paramètres d’analyse', 'Autoriser Google Analytics à mesurer les visites et les clics vers l’inscription et Google Play ?', 'Autoriser', 'Refuser'],
    it: ['Impostazioni di analisi', 'Consentire a Google Analytics di misurare le visite e i clic su registrazione e Google Play?', 'Consenti', 'Rifiuta']
  };
  const [title, description, allow, decline] = labels[document.documentElement.lang] || labels.en;
  let choice;
  try { choice = localStorage.getItem(key); } catch (_) {}
  const signal = navigator.globalPrivacyControl === true ||
    [navigator.doNotTrack, window.doNotTrack, navigator.msDoNotTrack].some(v => v === '1' || v === 'yes');
  function clearAnalytics() {
    window['ga-disable-' + id] = true;
    for (const cookie of ['_ga', '_ga_' + id.slice(2)]) {
      try {
        document.cookie = cookie + '=; Max-Age=0; Path=/';
        document.cookie = cookie + '=; Max-Age=0; Path=/; Domain=primebreeder.net';
      } catch (_) {}
    }
  }
  if (signal) {
    choice = 'no';
    try { localStorage.setItem(key, choice); } catch (_) {}
    clearAnalytics();
  }
  let initialized = false;
  function start() {
    if (signal || initialized) return;
    initialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date());
    let referrer = '';
    try { referrer = new URL(document.referrer).origin; } catch (_) {}
    gtag('config', id, {
      page_location: location.origin + location.pathname,
      page_referrer: referrer,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  const settings = document.createElement('details');
  settings.className = 'pb-analytics-settings';
  settings.open = choice !== 'yes' && choice !== 'no';
  const summary = document.createElement('summary');
  summary.textContent = title;
  const panel = document.createElement('div');
  const text = document.createElement('p');
  text.textContent = signal ? 'Analytics is off because your browser sent a privacy signal (GPC or Do Not Track).' : description;
  panel.append(text);
  for (const [value, label] of [['yes', allow], ['no', decline]]) {
    const button = document.createElement('button');
    if (signal && value === 'yes') continue;
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      choice = value;
      try { localStorage.setItem(key, value); } catch (_) {}
      window['ga-disable-' + id] = value !== 'yes';
      if (value === 'yes') start();
      if (value === 'no') clearAnalytics();
      settings.open = false;
      summary.focus({preventScroll:true});
    });
    panel.append(button);
  }
  settings.append(summary, panel);
  const footer = document.querySelector('.footer-bottom') || document.querySelector('footer') || document.body;
  const privacy = footer.querySelector('a[href$="privacy.html#choices"]');
  if (privacy) privacy.after(settings);
  else footer.append(settings);
  if (choice === 'yes') start();
  document.addEventListener('click', event => {
    if (choice !== 'yes' || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    if (link.hasAttribute('data-register') || (url.origin === location.origin && url.hash === '#/register')) {
      gtag('event', 'registration_click');
    } else if (url.hostname === 'play.google.com' || link.hasAttribute('data-play-store')) {
      gtag('event', 'google_play_click');
    }
  }, true);
})();
