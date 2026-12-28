
// Memastikan pengguna sudah login untuk mengakses API
function requireApiAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            success: false,
            message: 'Silakan login terlebih dahulu.'
        });
    }

    next();
}

// Memastikan pengguna memiliki role tertentu untuk API
function requireApiRole(role) {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.status(401).json({
                success: false,
                message: 'Silakan login terlebih dahulu.'
            });
        }

        if (req.session.user.role !== role) {
            return res.status(403).json({
                success: false,
                message: 'Akses ditolak. Anda tidak memiliki izin.'
            });
        }

        next();
    };
}

module.exports = {
    requireApiAuth,
    requireApiRole
};
