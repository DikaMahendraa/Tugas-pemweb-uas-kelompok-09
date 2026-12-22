/* CareConnect - modul-penugasan.js  (Anggota: I Gusti Agung Agatha Nanda)
   Halaman: /admin/assignments
   Fitur: (1) custom modal hapus + modal edit, (2) event delegation closest(), (3) validasi Regex pada select,
          (4) live preview penugasan + live search tabel tanpa reload. */
import { confirmDialog, showToast, submitPost, openModal } from './ui.js';

const ID_PATTERN = /^[1-9]\d*$/; // value option = ID database (angka bulat positif), bukan "" atau 0

const assignForm = document.getElementById('assignForm');
const editModal = document.getElementById('editAssignModal');
const editForm = document.getElementById('editAssignForm');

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

const setState = (input, valid, message) => {
  input.classList.toggle('is-valid', valid);
  input.classList.toggle('is-invalid', !valid);
  getErrorElement(input).textContent = valid ? '' : message; // textContent -> anti-XSS
  return valid;
};

/* ============ 1 & 2. Event Delegation pada tabel penugasan ============ */
// Satu listener di <tbody> menangani DUA jenis tombol: hapus dan edit.
document.querySelector('#assignTable tbody')?.addEventListener('click', async (event) => {
  const deleteBtn = event.target.closest('[data-delete-url]');
  if (deleteBtn) {
    const ok = await confirmDialog({
      title: `Hapus ${deleteBtn.dataset.deleteName}?`,
      text: deleteBtn.dataset.deleteText,
      okText: 'Hapus'
    });
    if (!ok) return;
    showToast('Menghapus penugasan...', 'info');
    submitPost(deleteBtn.dataset.deleteUrl);
    return;
  }

  const editBtn = event.target.closest('[data-edit-assignment]');
  if (editBtn && editModal) {
    editForm.action = editBtn.dataset.action;
    editModal.querySelector('[data-edit-resident]').textContent = editBtn.dataset.resident;
    const select = editForm.elements.caregiverId;
    select.value = editBtn.dataset.caregiverId;
    editForm.dataset.currentCaregiver = editBtn.dataset.caregiverId; // caregiver saat ini
    select.classList.remove('is-valid', 'is-invalid');
    getErrorElement(select).textContent = '';
    openModal(editModal);
  }
});

/* Daftar antrean <ul>: tombol "Pilih" mengisi select lansia (delegation pada <ul>) */
document.querySelector('.adm-queue')?.addEventListener('click', (event) => {
  const pick = event.target.closest('[data-pick-resident]');
  if (!pick || !assignForm) return;

  assignForm.elements.residentId.value = pick.dataset.pickResident;
  document.querySelectorAll('.adm-queue li').forEach((li) => li.classList.remove('is-selected'));
  pick.closest('li').classList.add('is-selected');
  validateAssign(false);
  assignForm.elements.caregiverId.focus();
});

/* ============ 3. Validasi (regex ID) + 4. Live preview ============ */
const preview = document.querySelector('[data-assign-preview]');

const updatePreview = () => {
  if (!assignForm || !preview) return;
  const residentSel = assignForm.elements.residentId;
  const caregiverSel = assignForm.elements.caregiverId;
  const ready = ID_PATTERN.test(residentSel.value) && ID_PATTERN.test(caregiverSel.value);
  preview.classList.toggle('is-on', ready);
  if (!ready) { preview.textContent = ''; return; }

  // buang bagian " (78 th)" supaya preview hanya menampilkan nama lansia
  const residentName = residentSel.selectedOptions[0].textContent.replace(/\s*\(\d+ th\)$/, '');
  const caregiverName = caregiverSel.selectedOptions[0].dataset.name;
  preview.textContent = `${residentName} akan dipantau oleh ${caregiverName}.`;
};

const validateAssign = (showErrors = true) => {
  const residentSel = assignForm.elements.residentId;
  const caregiverSel = assignForm.elements.caregiverId;
  const okResident = ID_PATTERN.test(residentSel.value);
  const okCaregiver = ID_PATTERN.test(caregiverSel.value);
  if (showErrors || residentSel.value) setState(residentSel, okResident, 'Pilih lansia terlebih dahulu.');
  if (showErrors || caregiverSel.value) setState(caregiverSel, okCaregiver, 'Pilih caregiver terlebih dahulu.');
  const submitBtn = assignForm.querySelector('[data-assign-submit]');
  if (submitBtn) submitBtn.disabled = !(okResident && okCaregiver);
  updatePreview();
  return okResident && okCaregiver;
};

if (assignForm) {
  // "input" juga terpicu saat pilihan <select> berubah
  assignForm.addEventListener('input', () => validateAssign(false));
  assignForm.addEventListener('submit', (event) => {
    if (validateAssign(true)) return;
    event.preventDefault();
    showToast('Pilih lansia dan caregiver terlebih dahulu.', 'error');
  });
  validateAssign(false);
}

const validateEdit = () => {
  const select = editForm.elements.caregiverId;
  if (!ID_PATTERN.test(select.value)) return setState(select, false, 'Pilih caregiver pengganti.');
  if (select.value === editForm.dataset.currentCaregiver) {
    return setState(select, false, 'Pilih caregiver yang berbeda dari sebelumnya.');
  }
  return setState(select, true, '');
};

if (editForm) {
  editForm.addEventListener('input', validateEdit);
  editForm.addEventListener('submit', (event) => {
    if (validateEdit()) return;
    event.preventDefault();
    showToast('Caregiver baru harus berbeda dari sebelumnya.', 'error');
  });
}

/* ============ Live search tabel penugasan + penghitung ============ */
const table = document.getElementById('assignTable');
if (table) {
  const searchInput = document.getElementById('assignSearch');
  const counter = document.querySelector('[data-assign-count]');
  const emptyBox = table.closest('.cc-card').querySelector('[data-empty]');
  const rows = [...table.tBodies[0].rows];

  const applyFilter = () => {
    const keyword = (searchInput?.value ?? '').trim().toLowerCase();
    let shown = 0;
    rows.forEach((row) => {
      row.hidden = !row.textContent.toLowerCase().includes(keyword);
      if (!row.hidden) shown++;
    });
    if (counter) counter.textContent = `Menampilkan ${shown} dari ${rows.length} penugasan`;
    if (emptyBox) emptyBox.hidden = shown > 0;
  };

  searchInput?.addEventListener('input', applyFilter);
  applyFilter();
}
