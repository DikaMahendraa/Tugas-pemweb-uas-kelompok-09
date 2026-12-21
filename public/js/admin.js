/* CareConnect - admin.js
   Layout bersama halaman Admin (ES6 module): tanggal di navbar dan sidebar mobile.
   Interaksi tiap fitur ada di modul masing-masing: modul-lansia.js, modul-caregiver.js, modul-penugasan.js */
import './ui.js'; // memuat modal, toast, dan flash->toast

const today = document.querySelector('[data-today]');
if (today) {
  today.textContent = new Date().toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
}

const toggle = document.querySelector('[data-nav-toggle]');
const setNav = (open) => {
  document.body.classList.toggle('adm-nav-open', open);
  toggle?.setAttribute('aria-expanded', String(open));
};
toggle?.addEventListener('click', () => setNav(!document.body.classList.contains('adm-nav-open')));
document.querySelectorAll('[data-nav-close]').forEach((el) => el.addEventListener('click', () => setNav(false)));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') setNav(false); });
