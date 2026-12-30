const CaregiverModel = require('../models/CaregiverModel');

// GET /api/caregivers
async function getAll(req, res) {
    try {
        const caregivers = await CaregiverModel.getAll();

        res.status(200).json({
            success: true,
            message: 'Data caregiver berhasil diambil.',
            data: caregivers
        });
    } catch (error) {
        console.error('[API CAREGIVER GETALL]', error);
        res.status(500).json({
            success: false,
            message: 'Gagal mengambil data caregiver.',
            data: null
        });
    }
}

module.exports = { getAll };