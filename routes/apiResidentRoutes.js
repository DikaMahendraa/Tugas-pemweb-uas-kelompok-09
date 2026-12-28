
const express = require('express');
const router = express.Router();

const ApiResidentController = require('../controllers/ApiResidentController');
const { requireApiRole } = require('../middleware/apiAuthMiddleware');

// Semua endpoint hanya bisa diakses admin
router.use(requireApiRole('admin'));

// GET: Mengambil seluruh data lansia
router.get('/', ApiResidentController.index);

// GET: Mengambil detail lansia berdasarkan ID
router.get('/:id', ApiResidentController.show);

// POST: Menambahkan data lansia
router.post('/', ApiResidentController.store);

// PUT: Memperbarui data lansia
router.put('/:id', ApiResidentController.update);

// DELETE: Menghapus data lansia
router.delete('/:id', ApiResidentController.destroy);

module.exports = router;
