
/* CareConnect - modul-caregiver.js  (Anggota: I Gede Mahesa Adinata)
   Halaman: /admin/caregivers, /admin/caregivers/new, /admin/caregivers/:id/edit, /admin/caregivers/:id
   Fitur: (1) custom modal hapus, (2) event delegation closest(), (3) validasi Regex real-time + anti-XSS,
          (4) live search + filter status + penghitung tanpa reload. */

import { confirmDialog, showToast, submitPost } from './ui.js';

/* ============ 1 & 2. Modal hapus + Event Delegation ============ */

const deleteAreas = document.querySelectorAll('#caregiverTable tbody, [data-delete-area]');

deleteAreas.forEach((area) => {
  area.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-delete-url]');
    if (!button || !area.contains(button)) return;

    const ok = await confirmDialog({
      title: `Nonaktifkan ${button.dataset.deleteName}?`,
      text: button.dataset.deleteText || 'Akun caregiver akan dinonaktifkan.',
      okText: 'Nonaktifkan'
    });

    if (!ok) return;

    showToast(`Menonaktifkan ${button.dataset.deleteName}...`, 'info');
    submitPost(button.dataset.deleteUrl);
  });
});

/* ============ 3. Validasi form real-time berbasis Regex ============ */

const rules = {
  fullName: {
    pattern: /^[A-Za-z][A-Za-z\s.'-]{2,59}$/,
    message: 'Nama 3-60 karakter, diawali huruf, tanpa angka.'
  },
  email: {
    pattern: /^[\w.+-]+@[\w-]+(\.[\w-]+)*\.[A-Za-z]{2,}$/,
    message: 'Format email tidak valid, contoh: rina@care.id'
  },
  phone: {
    pattern: /^(\+62|0)8\d{7,11}$/,
    message: 'Nomor HP diawali 08 atau +628, lalu 7-11 digit, tanpa spasi.'
  },
  address: {
    pattern: /^[\s\S]{10,255}$/,
    message: 'Alamat minimal 10 karakter.'
  },
  password: {
    // Dua lookahead: wajib ada huruf dan angka, total minimal 8 karakter
    pattern: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
    message: 'Minimal 8 karakter dengan kombinasi huruf dan angka.'
  }
};

const getErrorElement = (input) => {
  const field = input.closest('.cc-field') ?? input.parentElement;
  field.querySelectorAll('.cc-error').forEach((el) => el.remove());

  let span = field.querySelector('.ui-error');

  if (!span) {
    span = document.createElement('span');
    span.className = 'ui-error';
    field.append(span);
  }

  return span;
};

const validateField = (input) => {
  const rule = rules[input?.name];
  if (!rule) return true;

  const value = input.name === 'password' ? input.value : input.value.trim();
  const valid = rule.pattern.test(value);

  input.classList.toggle('is-valid', valid);
  input.classList.toggle('is-invalid', !valid);

  getErrorElement(input).textContent = valid ? '' : rule.message;

  return valid;
};

const form = document.getElementById('caregiverForm');

if (form) {
  // Password tidak ada di form edit -> otomatis tidak ikut dicek
  const fields = [...form.elements].filter((el) => rules[el.name]);

  // Validasi ketika pengguna mengetik
  form.addEventListener('input', (event) => validateField(event.target));

  // Tambahan: validasi ketika pengguna selesai mengisi input
  form.addEventListener('focusout', (event) => {
    if (rules[event.target.name]) {
      validateField(event.target);
    }
  });

  // Validasi ketika form dikirim
  form.addEventListener('submit', (event) => {
    const results = fields.map(validateField);

    if (results.every(Boolean)) return;

    event.preventDefault();
    form.querySelector('.is-invalid')?.focus();
    showToast('Periksa kembali isian yang berwarna merah.', 'error');
  });
}

/* ============ 4. Live search + filter status + penghitung ============ */

const table = document.getElementById('caregiverTable');

if (table) {
  const searchInput = document.getElementById('caregiverSearch');
  const statusSelect = document.getElementById('caregiverStatus');
  const counter = document.querySelector('[data-caregiver-count]');
  const emptyBox = document.querySelector('[data-empty]');
  const rows = [...table.tBodies[0].rows];

  const applyFilter = () => {
    const keyword = (searchInput?.value ?? '').trim().toLowerCase();
    const status = statusSelect?.value ?? '';

    let shown = 0;

    // Menghitung seluruh caregiver aktif
    const active = rows.filter(
      (row) => row.dataset.status === 'active'
    ).length;

    rows.forEach((row) => {
      const visible = row.textContent.toLowerCase().includes(keyword)
        && (!status || row.dataset.status === status);

      row.hidden = !visible;

      if (visible) {
        shown++;
      }
    });

    if (counter) {
      counter.textContent = `Menampilkan ${shown} dari ${rows.length} caregiver (${active} aktif)`;
    }

    if (emptyBox) emptyBox.hidden = shown > 0;
  };

  searchInput?.addEventListener('input', applyFilter);
  statusSelect?.addEventListener('change', applyFilter);
  applyFilter();
}
