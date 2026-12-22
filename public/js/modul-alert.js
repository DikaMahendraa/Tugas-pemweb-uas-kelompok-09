/* CareConnect - modul-alert.js  (Anggota: I Gede Swastika)
   Halaman: /caregiver/alerts (daftar) dan /caregiver/alerts/:id (detail), login sebagai caregiver.
   Fitur: (1) custom modal konfirmasi "Selesaikan alert", (2) event delegation closest() pada baris tabel,
          (3) validasi Regex catatan real-time + anti-XSS, (4) live search + filter status tanpa reload. */
import { confirmDialog, showToast } from "./ui.js";

/* ============ Halaman daftar alert ============ */
const alertBody = document.querySelector("#alertTable tbody");
if (alertBody) {
  // Event Delegation: satu listener di <tbody>, klik di mana saja pada baris membuka detail
  alertBody.addEventListener("click", (event) => {
    const target = event.target;

    // Pastikan target merupakan elemen HTML
    if (!(target instanceof Element)) return;

    // Abaikan klik pada elemen interaktif
    if (target.closest("a, button, input, select, textarea")) return;

    // Cari baris alert terdekat
    const row = target.closest("tr[data-href]");

    // Pastikan baris berada di dalam tabel alert
    if (!row || !alertBody.contains(row)) return;

    // Buka halaman detail alert
    const destination = row.dataset.href;
    if (destination) {
      window.location.href = destination;
    }
  });

  const searchInput = document.getElementById("alertSearch");
  const statusSelect = document.getElementById("alertStatus");
  const filterForm = document.getElementById("alertFilterForm");
  const counter = document.querySelector("[data-alert-count]");
  const emptyBox = document.querySelector("[data-alert-empty]");
  const tableWrap = document.querySelector(".cc-table-wrapper");
  const rows = [...alertBody.rows];

  const applyFilter = () => {
    const keyword = (searchInput?.value ?? "").trim().toLowerCase();
    const status = statusSelect?.value ?? "";
    let shown = 0;
    rows.forEach((row) => {
      const visible =
        row.textContent.toLowerCase().includes(keyword) &&
        (!status || row.dataset.status === status);
      row.hidden = !visible;
      if (visible) shown++;
    });
    if (counter)
      counter.textContent = `${shown} dari ${rows.length} Notifications`;
    if (emptyBox) emptyBox.hidden = shown > 0;
    if (tableWrap) tableWrap.hidden = shown === 0;
  };

  searchInput?.addEventListener("input", applyFilter);
  statusSelect?.addEventListener("change", applyFilter);
  // versi UTS memakai onchange="this.form.submit()" (reload); sekarang submit dibatalkan
  filterForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    applyFilter();
  });
  applyFilter();
}

/* ============ Halaman detail alert ============ */
const NOTE_PATTERN = /^(?=[\s\S]*[A-Za-z]{3})[\s\S]{10,2000}$/; // 10-2000 karakter, minimal 3 huruf berurutan

const followForm = document.getElementById("followUpForm");
if (followForm) {
  const note = followForm.elements.note;
  const counter = document.querySelector("[data-note-counter]");
  const errorBox = document.querySelector("[data-note-error]");

  // required = false saat mengetik / "ditinjau" (boleh kosong); true saat "Selesaikan alert"
  const validateNote = (required = false) => {
    const value = note.value.trim();
    const valid = value === "" ? !required : NOTE_PATTERN.test(value);
    note.classList.toggle("is-valid", valid && value !== "");
    note.classList.toggle("is-invalid", !valid);
    errorBox.textContent = valid
      ? ""
      : "Catatan 10-2000 karakter dan memuat minimal 3 huruf berurutan."; // anti-XSS
    return valid;
  };

  const updateCounter = () => {
    const length = note.value.length;
    counter.textContent = `${length} / 2000 karakter`;
    counter.classList.toggle("is-limit", length > 1900);
  };

  note.addEventListener("input", () => {
    updateCounter();
    validateNote(false);
  });
  updateCounter();

  followForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // submit asli dibatalkan dulu
    const action = event.submitter?.value; // tombol mana yang ditekan
    if (!action) return;

    if (!validateNote(action === "resolve")) {
      note.focus();
      showToast(
        "Catatan belum valid. Perbaiki isian yang berwarna merah.",
        "error",
      );
      return;
    }

    if (action === "resolve") {
      const ok = await confirmDialog({
        title: "Selesaikan alert ini?",
        text: "Alert akan ditandai selesai dan tidak dapat diubah lagi.",
        okText: "Ya, selesaikan",
        danger: false,
      });
      if (!ok) return;
    }

    // form.submit() tidak membawa nilai tombol, jadi disimpan di input hidden "action"
    const hidden = document.createElement("input");
    hidden.type = "hidden";
    hidden.name = "action";
    hidden.value = action;
    followForm.append(hidden);
    followForm.submit();
  });
}
