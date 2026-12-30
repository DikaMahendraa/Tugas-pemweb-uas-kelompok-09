
// Middleware autentikasi khusus REST API

function apiAuthMiddleware(req, res, next) {

    // Periksa apakah pengguna sudah login
    if (!req.session || !req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Silakan login terlebih dahulu.'
        });
    }

    // Periksa apakah pengguna memiliki role admin
    if (req.session.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Akses ditolak. Khusus admin.'
        });
    }

    // Jika lolos semua pemeriksaan, lanjutkan
    next();
}

module.exports = apiAuthMiddleware;
