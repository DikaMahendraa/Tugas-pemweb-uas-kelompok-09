const express = require('express');
const router = express.Router();

const AssignmentApiController = require('../controllers/AssignmentApiController');
const apiAuthMiddleware = require('../middleware/apiAuthMiddleware');

// Semua endpoint API hanya bisa diakses admin
router.use(apiAuthMiddleware);

// GET seluruh penugasan
router.get('/', AssignmentApiController.getAll);

// GET detail penugasan berdasarkan ID
router.get('/:id', AssignmentApiController.getById);

// POST membuat penugasan baru
router.post('/', AssignmentApiController.create);
router.put('/:id', AssignmentApiController.update);

// DELETE menghapus penugasan
router.delete('/:id', AssignmentApiController.destroy);

module.exports = router;