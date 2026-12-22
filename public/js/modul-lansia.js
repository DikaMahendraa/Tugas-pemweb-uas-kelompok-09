/* CareConnect - modul-lansia.js  (Anggota: I Gede Dika Mahendra Putra)
   Halaman: /admin/residents, /admin/residents/new, /admin/residents/:id/edit, /admin/residents/:id
   Fitur: (1) custom modal hapus, (2) event delegation closest(), (3) validasi Regex real-time + anti-XSS,
          (4) live search + penghitung tanpa reload. */
import { confirmDialog, showToast, submitPost } from './ui.js';

/* ============ 1 & 2. Modal hapus + Event Delegation ============ */
// Satu listener per area induk (tbody / area tombol detail), bukan per tombol hapus.
const deleteAreas = document.querySelectorAll('#residentTable tbody, [data-delete-area]');

deleteAreas.forEach((area) => {
  area.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-delete-url]'); // ikon <svg> pun tetap terdeteksi
    if (!button) return;                                       // bukan tombol hapus -> abaikan

    const ok = await confirmDialog({
      title: `Hapus ${button.dataset.deleteName}?`,
      text: button.dataset.deleteText || 'Data yang dihapus tidak dapat dikembalikan.',
      okText: 'Hapus'
    });
    if (!ok) return;
    showToast(`Menghapus ${button.dataset.deleteName}...`, 'info');
    submitPost(button.dataset.deleteUrl);
  });
});

/* ============ 3. Validasi form real-time berbasis Regex ============ */
const today = () => {
  const date = new Date();
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
};

const isValidDate = (value) => {
  const date = new Date(`${value}T00:00:00`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
};

const rules = {
  fullName: {
    pattern: /^[A-Za-z][A-Za-z\s.'-]{2,59}$/,
    message: 'Nama 3-60 karakter, diawali huruf, tanpa angka.'
  },
  birthDate: {
  pattern: /^(19|20)\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
  message: 'Tanggal lahir wajib diisi dengan tanggal kalender yang valid.',
  extra: (value) => {
    if (!isValidDate(value)) {
      return 'Tanggal lahir tidak valid.';
    }

    return value <= today() || 'Tanggal lahir tidak boleh melebihi hari ini.';
  }
},
  address: {
    pattern: /^[\s\S]{10,255}$/,
    message: 'Alamat minimal 10 karakter.'
  },
  phone: {
    pattern: /^(\+62|0)8\d{7,11}$/,
    message: 'Nomor HP diawali 08 atau +628, lalu 7-11 digit.',
    optional: true // nomor HP lansia boleh kosong
  },
  familyContactName: {
    pattern: /^[A-Za-z][A-Za-z\s.'-]{2,59}$/,
    message: 'Nama kontak keluarga 3-60 karakter, tanpa angka.'
  },
  familyContactPhone: {
    pattern: /^(\+62|0)8\d{7,11}$/,
    message: 'Nomor HP diawali 08 atau +628, lalu 7-11 digit.'
  }
};

// Mencari <span class="ui-error"> di bawah input; kalau belum ada, dibuat.
const getErrorElement = (input) => {
  const field = input.closest('.cc-field') ?? input.parentElement;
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

  const value = input.value.trim();
  let valid = rule.pattern.test(value);
  let message = rule.message;

  if (rule.optional && value === '') valid = true;
  if (valid && rule.extra && value !== '') {
    const result = rule.extra(value);
    if (result !== true) { valid = false; message = result; }
  }

  input.classList.toggle('is-valid', valid && value !== '');
  input.classList.toggle('is-invalid', !valid);
  getErrorElement(input).textContent = valid ? '' : message; // textContent -> anti-XSS
  return valid;
};

// Radio tidak bisa dicek regex, jadi dicek apakah ada yang :checked
const validateGender = (form) => {
  const group = form.querySelector('.cc-choice');
  const checked = form.querySelector('input[name="gender"]:checked');
  group?.classList.toggle('ui-choice-invalid', !checked);
  if (group) {
    const field = group.closest('.cc-field');
    let span = field.querySelector('.ui-error');
    if (!span) { span = document.createElement('span'); span.className = 'ui-error'; field.append(span); }
    span.textContent = checked ? '' : 'Pilih jenis kelamin.';
  }
  return Boolean(checked);
};

const form = document.getElementById('residentForm');
if (form) {
  const fields = [...form.elements].filter((el) => rules[el.name]);

  form.addEventListener('input', (event) => validateField(event.target));          // saat mengetik
  form.addEventListener('change', (event) => {
    if (event.target.name === 'gender') validateGender(form);                        // radio
    else validateField(event.target);
  });

  form.addEventListener('submit', (event) => {
    const results = fields.map(validateField);
    const genderOk = form.querySelector('input[name="gender"]') ? validateGender(form) : true;
    if (results.every(Boolean) && genderOk) return;                                  // semua benar -> kirim

    event.preventDefault();                                                          // batalkan kirim
    form.querySelector('.is-invalid, .ui-choice-invalid input')?.focus();
    showToast('Periksa kembali isian yang berwarna merah.', 'error');
  });
}

/* ============ 4. Live search + filter + penghitung (tanpa reload) ============ */
const table = document.getElementById('residentTable');
if (table) {
  const searchInput = document.getElementById('residentSearch');
  const statusSelect = document.getElementById('residentStatus');
  const counter = document.querySelector('[data-resident-count]');
  const emptyBox = document.querySelector('[data-empty]');
  const rows = [...table.tBodies[0].rows];

  const applyFilter = () => {
    const keyword = (searchInput?.value ?? '').trim().toLowerCase();
    const status = statusSelect?.value ?? '';
    let shown = 0;

    rows.forEach((row) => {
      const matchText = row.textContent.toLowerCase().includes(keyword);
      const matchStatus = !status || row.dataset.status === status;
      row.hidden = !(matchText && matchStatus);
      if (!row.hidden) shown++;
    });

    if (counter) counter.textContent = `Menampilkan ${shown} dari ${rows.length} lansia`;
    if (emptyBox) emptyBox.hidden = shown > 0;
  };

  searchInput?.addEventListener('input', applyFilter);
  statusSelect?.addEventListener('change', applyFilter);
  applyFilter();
}
