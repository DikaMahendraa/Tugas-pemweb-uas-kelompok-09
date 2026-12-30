const CaregiverModel = require('../models/CaregiverModel');
const AssignmentModel = require('../models/AssignmentModel');

// GET /api/assignments
async function getAll(req, res) {
    try {
        const assignments = await AssignmentModel.getAll();

        return res.status(200).json({
            success: true,
            message: 'Data penugasan berhasil diambil.',
            data: assignments
        });

    } catch (error) {
        console.error('[API ASSIGNMENTS] getAll:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
}

// GET /api/assignments/:id
async function getById(req, res) {
    try {
        const { id } = req.params;

        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID penugasan tidak valid.'
            });
        }

        const assignment = await AssignmentModel.getById(id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Penugasan tidak ditemukan.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Detail penugasan berhasil diambil.',
            data: assignment
        });

    } catch (error) {
        console.error('[API ASSIGNMENTS] getById:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
}

// POST /api/assignments
async function create(req, res) {
    try {
        const { residentId, caregiverId } = req.body;

        // Validasi format ID
        if (
            !/^[1-9]\d*$/.test(String(residentId || '')) ||
            !/^[1-9]\d*$/.test(String(caregiverId || ''))
        ) {
            return res.status(400).json({
                success: false,
                message: 'ID lansia dan caregiver harus berupa bilangan bulat positif.'
            });
        }

        // Pastikan lansia belum memiliki penugasan
        const unassignedResidents = await AssignmentModel.getUnassignedResidents();

        const residentExists = unassignedResidents.some(
            resident => resident.id === Number(residentId)
        );

        if (!residentExists) {
            return res.status(400).json({
                success: false,
                message: 'Lansia tidak ditemukan atau sudah memiliki caregiver.'
            });
        }

        // Pastikan caregiver tersedia dan aktif
        const caregiver = await CaregiverModel.getById(caregiverId);

        if (!caregiver || caregiver.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Caregiver tidak ditemukan atau tidak aktif.'
            });
        }

        // Simpan penugasan
        const newId = await AssignmentModel.create(
            Number(residentId),
            Number(caregiverId)
        );

        const assignment = await AssignmentModel.getById(newId);

        return res.status(201).json({
            success: true,
            message: 'Penugasan berhasil dibuat.',
            data: assignment
        });

    } catch (error) {
        console.error('[API ASSIGNMENTS] create:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
}

// PUT /api/assignments/:id
async function update(req, res) {
    try {
        const { id } = req.params;
        const { caregiverId } = req.body;

        // Validasi ID penugasan dan caregiver
        if (
            !/^[1-9]\d*$/.test(id) ||
            !/^[1-9]\d*$/.test(String(caregiverId || ''))
        ) {
            return res.status(400).json({
                success: false,
                message: 'ID penugasan dan caregiver tidak valid.'
            });
        }

        // Pastikan penugasan tersedia
        const existingAssignment = await AssignmentModel.getById(id);

        if (!existingAssignment) {
            return res.status(404).json({
                success: false,
                message: 'Penugasan tidak ditemukan.'
            });
        }

        // Pastikan caregiver tersedia dan aktif
        const caregiver = await CaregiverModel.getById(caregiverId);

        if (!caregiver || caregiver.status !== 'active') {
            return res.status(400).json({
                success: false,
                message: 'Caregiver tidak ditemukan atau tidak aktif.'
            });
        }

        // Perbarui caregiver pada penugasan
        await AssignmentModel.update(
            Number(id),
            Number(caregiverId)
        );

        // Ambil data terbaru
        const updatedAssignment = await AssignmentModel.getById(id);

        return res.status(200).json({
            success: true,
            message: 'Penugasan berhasil diperbarui.',
            data: updatedAssignment
        });

    } catch (error) {
        console.error('[API ASSIGNMENTS] update:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
}

// DELETE /api/assignments/:id
async function destroy(req, res) {
    try {
        const { id } = req.params;

        // Validasi ID
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'ID penugasan tidak valid.'
            });
        }

        // Pastikan penugasan tersedia
        const assignment = await AssignmentModel.getById(id);

        if (!assignment) {
            return res.status(404).json({
                success: false,
                message: 'Penugasan tidak ditemukan.'
            });
        }

        // Hapus penugasan
        await AssignmentModel.deleteById(Number(id));

        return res.status(200).json({
            success: true,
            message: 'Penugasan berhasil dihapus.'
        });

    } catch (error) {
        console.error('[API ASSIGNMENTS] destroy:', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan pada server.'
        });
    }
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    destroy
};