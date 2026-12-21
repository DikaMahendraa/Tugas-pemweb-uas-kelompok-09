/* CareConnect - ui.js
   Komponen UI bersama (ES6 module): custom modal, toast, dan dialog konfirmasi.
   Dipakai oleh semua modul: import { confirmDialog, showToast, submitPost } from './ui.js'; */

const NO_SCROLL = 'ui-no-scroll';

/* ---------- Modal (dikendalikan classList: add / remove / toggle) ---------- */
export const openModal = (modal) => {
  if (!modal) return;
  modal.classList.add('is-open');
  document.body.classList.add(NO_SCROLL);
  modal.setAttribute('aria-hidden', 'false');
  // fokus ke tombol Batal supaya aman bila user menekan Enter
  modal.querySelector('[data-modal-close]')?.focus();
};

export const closeModal = (modal) => {
  if (!modal || !modal.classList.contains('is-open')) return;
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  if (!document.querySelector('.ui-modal.is-open')) document.body.classList.remove(NO_SCROLL);
  modal.dispatchEvent(new CustomEvent('modal:close'));
};

// Klik area gelap di luar kotak modal, atau tombol ber-atribut data-modal-close
document.addEventListener('click', (event) => {
  const modal = event.target.closest('.ui-modal');
  if (!modal) return;
  if (event.target === modal || event.target.closest('[data-modal-close]')) closeModal(modal);
});

// Tombol keyboard Escape menutup modal yang sedang terbuka
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  document.querySelectorAll('.ui-modal.is-open').forEach(closeModal);
});

/* ---------- Dialog konfirmasi: pengganti confirm() ---------- */
export const confirmDialog = ({ title, text = '', okText = 'Hapus', cancelText = 'Batal', danger = true }) => {
  const modal = document.getElementById('confirmModal');
  if (!modal) return Promise.resolve(false);

  const okBtn = modal.querySelector('[data-confirm-ok]');
  const cancelBtn = modal.querySelector('[data-modal-close]');
  modal.querySelector('[data-confirm-title]').textContent = title;
  modal.querySelector('[data-confirm-text]').textContent = text;
  okBtn.textContent = okText;
  cancelBtn.textContent = cancelText;
  okBtn.classList.toggle('ui-btn--danger', danger); // true -> merah, false -> biru

  return new Promise((resolve) => {
    let answered = false;
    const onOk = () => { answered = true; closeModal(modal); };
    okBtn.addEventListener('click', onOk, { once: true });
    modal.addEventListener('modal:close', () => {
      okBtn.removeEventListener('click', onOk);
      resolve(answered); // true = OK ditekan, false = ditutup dengan cara lain
    }, { once: true });
    openModal(modal);
  });
};

/* ---------- Toast: pengganti alert() ---------- */
export const showToast = (message, type = 'info', duration = 3500) => {
  let stack = document.getElementById('toastStack');
  if (!stack) {
    stack = document.createElement('div');
    stack.id = 'toastStack';
    stack.className = 'ui-toast-stack';
    stack.setAttribute('role', 'status');
    stack.setAttribute('aria-live', 'polite');
    document.body.append(stack);
  }
  const toast = document.createElement('div');
  toast.className = `ui-toast ui-toast--${type}`;
  toast.textContent = message; // textContent: aman dari XSS
  stack.append(toast);
  requestAnimationFrame(() => toast.classList.add('is-show'));
  setTimeout(() => {
    toast.classList.remove('is-show');
    setTimeout(() => toast.remove(), 300);
  }, duration);
};

/* ---------- Kirim POST lewat form tersembunyi (dipakai setelah konfirmasi hapus) ---------- */
export const submitPost = (url, fields = {}) => {
  const form = document.createElement('form');
  form.method = 'post';
  form.action = url;
  form.hidden = true;
  const csrf = document.querySelector('meta[name="csrf-token"]')?.content;
  Object.entries({ ...(csrf ? { _csrf: csrf } : {}), ...fields }).forEach(([name, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = value;
    form.append(input);
  });
  document.body.append(form);
  form.submit();
};

/* ---------- Flash dari server -> toast ---------- */
document.querySelectorAll('[data-flash-message]').forEach((el) => {
  showToast(el.dataset.flashMessage, el.dataset.flashType === 'error' ? 'error' : 'success');
  el.remove();
});
