import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`);
  });
}

const isTextField = (el) => el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');

// Κυλάει τη σελίδα ώστε το ενεργό πεδίο να φαίνεται πάνω από το πληκτρολόγιο.
// Το visualViewport χρειάζεται για το iOS, όπου το dvh δεν μικραίνει με το πληκτρολόγιο.
const keepFieldVisible = () => {
  const field = document.activeElement;
  if (!isTextField(field)) return;
  if (!field.closest('.form-panel')) {
    field.scrollIntoView({ block: 'nearest' });
    return;
  }

  const viewport = window.visualViewport;
  const viewTop = viewport?.offsetTop ?? 0;
  const viewBottom = viewTop + (viewport?.height ?? window.innerHeight);

  // Η κολλημένη μπάρα της τελικής τιμής (κινητό) καλύπτει το πάνω μέρος της οθόνης
  const total = document.querySelector('.mobile-total');
  const covered = total.offsetHeight ? parseFloat(getComputedStyle(total).top) + total.offsetHeight : 0;

  const box = field.closest('.input-wrap').getBoundingClientRect();
  // Στα πεδία της τελευταίας σειράς πρέπει να φαίνεται και το κουμπί επαναφοράς
  const last = field.closest('.field-grid') ? document.querySelector('.reset-button') : null;
  const bottom = last ? last.getBoundingClientRect().bottom : box.bottom;

  const roomAbove = box.top - Math.max(viewTop, covered) - 8;
  const overflow = bottom - viewBottom + 8;
  const delta = Math.min(Math.max(overflow, 0), roomAbove);
  if (delta) window.scrollBy({ top: delta, behavior: 'smooth' });
};

document.addEventListener('focusin', (e) => {
  if (!isTextField(e.target)) return;
  document.body.classList.add('keyboard-open');
  setTimeout(keepFieldVisible, 300);
});
document.addEventListener('input', keepFieldVisible);

let viewportHeight = window.visualViewport?.height;
window.visualViewport?.addEventListener('resize', () => {
  const { height } = window.visualViewport;
  // Μόνο όταν ανοίγει πληκτρολόγιο, όχι όταν απλώς κρύβεται/εμφανίζεται η μπάρα του browser
  if (viewportHeight - height > 120) setTimeout(keepFieldVisible, 100);
  viewportHeight = height;
});
document.addEventListener('focusout', () => {
  document.body.classList.remove('keyboard-open');
});
