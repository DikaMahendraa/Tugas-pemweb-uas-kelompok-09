const express = require('express');
const router = express.Router();
const CaregiverApiController = require('../controllers/CaregiverApiController');

// Hanya admin; balasannya JSON, bukan redirect ke halaman login
router.use((req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({ success: false, message: 'Silakan login dahulu.', data: null });
    }
    if (req.session.user.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Akses ditolak.', data: null });
    }
    next();
});

router.get('/', CaregiverApiController.getAll);

module.exports = router;