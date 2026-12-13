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
document.addEventListener('focusin', (e) => {
  if (!isTextField(e.target)) return;
  document.body.classList.add('keyboard-open');
  setTimeout(() => e.target.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300);
});
document.addEventListener('focusout', () => {
  document.body.classList.remove('keyboard-open');
});
