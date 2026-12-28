
const ResidentModel = require('../models/ResidentModel');

// GET /api/residents
// Mengambil seluruh data lansia
async function index(req, res) {
    try {
        const residents = await ResidentModel.getAll();

        return res.status(200).json({
            success: true,
            message: 'Data lansia berhasil diambil.',
            data: residents
        });
    } catch (error) {
        console.error('[API RESIDENT INDEX]', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil data lansia.'
        });
    }
}

// GET /api/residents/:id
// Mengambil detail satu lansia
async function show(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID lansia tidak valid.'
            });
        }

        const resident = await ResidentModel.findById(id);

        if (!resident) {
            return res.status(404).json({
                success: false,
                message: 'Data lansia tidak ditemukan.'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Detail lansia berhasil diambil.',
            data: resident
        });
    } catch (error) {
        console.error('[API RESIDENT SHOW]', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat mengambil detail lansia.'
        });
    }
}

// Validasi data lansia untuk POST dan PUT
function validateResident(data) {
    const {
        fullName,
        birthDate,
        gender,
        address,
        phone,
        familyContactName,
        familyContactPhone
    } = data;

    const errors = [];

    if (typeof fullName !== 'string' || !fullName.trim()) {
        errors.push('Nama lansia wajib diisi.');
    } else if (fullName.trim().length > 100) {
        errors.push('Nama maksimal 100 karakter.');
    }

    if (typeof birthDate !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(birthDate) ||
        !isValidDate(birthDate)) {
        errors.push('Tanggal lahir harus menggunakan format YYYY-MM-DD yang valid.');
    } else {
        const today = new Date();
        const [year, month, day] = birthDate.split('-').map(Number);
        const birth = new Date(year, month - 1, day);

        if (birth > today) {
            errors.push('Tanggal lahir tidak boleh di masa depan.');
        }
    }

    if (!['L', 'P'].includes(gender)) {
        errors.push('Jenis kelamin harus L atau P.');
    }

    if (typeof address !== 'string' || !address.trim()) {
        errors.push('Alamat wajib diisi.');
    } else if (address.trim().length > 255) {
        errors.push('Alamat maksimal 255 karakter.');
    }

    if (phone && (
        typeof phone !== 'string' ||
        !/^[0-9+\-\s()]{8,20}$/.test(phone)
    )) {
        errors.push('Nomor telepon tidak valid.');
    }

    if (familyContactName &&
        (typeof familyContactName !== 'string' ||
        familyContactName.trim().length > 100)) {
        errors.push('Nama kontak keluarga maksimal 100 karakter.');
    }

    if (familyContactPhone && (
        typeof familyContactPhone !== 'string' ||
        !/^[0-9+\-\s()]{8,20}$/.test(familyContactPhone)
    )) {
        errors.push('Nomor telepon keluarga tidak valid.');
    }

    return errors;
}

function isValidDate(dateString) {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);

    return date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;
}

// POST /api/residents
// Menambahkan data lansia
async function store(req, res) {
    try {
        const errors = validateResident(req.body);

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validasi gagal.',
                errors
            });
        }

        const residentId = await ResidentModel.create(req.body);
        const resident = await ResidentModel.findById(residentId);

        return res.status(201).json({
            success: true,
            message: 'Data lansia berhasil ditambahkan.',
            data: resident
        });
    } catch (error) {
        console.error('[API RESIDENT STORE]', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat menambahkan data lansia.'
        });
    }
}

// PUT /api/residents/:id
// Memperbarui data lansia
async function update(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID lansia tidak valid.'
            });
        }

        const existingResident = await ResidentModel.findById(id);

        if (!existingResident) {
            return res.status(404).json({
                success: false,
                message: 'Data lansia tidak ditemukan.'
            });
        }

        const errors = validateResident(req.body);

        if (errors.length > 0) {
            return res.status(400).json({
                success: false,
                message: 'Validasi gagal.',
                errors
            });
        }

        await ResidentModel.update(id, req.body);

        const updatedResident = await ResidentModel.findById(id);

        return res.status(200).json({
            success: true,
            message: 'Data lansia berhasil diperbarui.',
            data: updatedResident
        });
    } catch (error) {
        console.error('[API RESIDENT UPDATE]', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat memperbarui data lansia.'
        });
    }
}

// DELETE /api/residents/:id
// Penghapusan sementara ditolak untuk melindungi riwayat lansia.
async function destroy(req, res) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ID lansia tidak valid.'
            });
        }

        const resident = await ResidentModel.findById(id);

        if (!resident) {
            return res.status(404).json({
                success: false,
                message: 'Data lansia tidak ditemukan.'
            });
        }

        return res.status(409).json({
            success: false,
            message: 'Penghapusan dinonaktifkan sementara untuk melindungi riwayat aktivitas dan penugasan lansia.'
        });
    } catch (error) {
        console.error('[API RESIDENT DELETE]', error);

        return res.status(500).json({
            success: false,
            message: 'Terjadi kesalahan saat menghapus data lansia.'
        });
    }
}

module.exports = {
    index,
    show,
    store,
    update,
    destroy
};
