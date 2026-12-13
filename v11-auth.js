// Same SDK, [DEFAULT] app and persistence ordering as firebase_auth_web.
// Share the application session across the public site and app.
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js';
import {initializeAuth, indexedDBLocalPersistence, browserLocalPersistence,
  browserSessionPersistence, onAuthStateChanged, signOut}
  from 'https://www.gstatic.com/firebasejs/11.9.1/firebase-auth.js';
import {firebaseConfig} from './v11-auth-config.js';

const strings = {
  en: ['Sign in', 'Open app', 'Profile', 'Sign out', 'Could not sign out. Try again.'],
  de: ['Anmelden', 'App öffnen', 'Profil', 'Abmelden', 'Abmeldung fehlgeschlagen. Bitte erneut versuchen.'],
  fr: ['Se connecter', 'Ouvrir l’application', 'Profil', 'Se déconnecter', 'La déconnexion a échoué. Réessayez.'],
  es: ['Iniciar sesión', 'Abrir aplicación', 'Perfil', 'Cerrar sesión', 'No se pudo cerrar la sesión. Inténtalo de nuevo.'],
  it: ['Accedi', 'Apri app', 'Profilo', 'Esci', 'Disconnessione non riuscita. Riprova.']
};
const lang = document.documentElement.lang;
const [login, open, profile, logout, failed] = strings[lang] || strings.en;
const appUrl = '/app/?lang=' + encodeURIComponent(lang);
const nav = document.getElementById('navigation');
const button = document.createElement('button');
button.className = 'session-exit';
button.type = 'button';
button.textContent = logout;
button.hidden = true;
nav.append(button);
const feedback = document.createElement('span');
feedback.setAttribute('role', 'status');
nav.append(feedback);
function render(user) {
  const ready = user && (user.emailVerified || !user.providerData.some(p => p.providerId === 'password'));
  for (const link of document.querySelectorAll('[data-auth-entry],[data-auth-account],[data-session-link]')) {
    const isProfile = link.hasAttribute('data-auth-account');
    link.textContent = ready ? (isProfile ? profile : open) : login;
    link.href = appUrl + (ready ? (isProfile ? '#/profile' : '#/dashboard') : '#/sign-in');
  }
  for (const link of document.querySelectorAll('[data-register]')) {
    link.dataset.initial ??= link.textContent;
    link.textContent = ready ? document.documentElement.dataset.dashboard : link.dataset.initial;
    link.href = appUrl + (ready ? '#/dashboard' : '#/register');
  }
  for(const guest of document.querySelectorAll('[data-guest]')) guest.hidden = !!ready;
  nav.classList.toggle('session-ready', !!ready);
  button.hidden = !user;
  feedback.textContent = '';
}
const auth = initializeAuth(initializeApp(firebaseConfig), {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence]
});
onAuthStateChanged(auth, render, () => render(null));
button.addEventListener('click', async () => {
  button.disabled = true;
  try {
    await signOut(auth);
    render(null);
  } catch {
    feedback.textContent = failed;
  } finally {
    button.disabled = false;
  }
});
window.addEventListener('pageshow', event => {
  if (event.persisted) render(auth.currentUser);
});
