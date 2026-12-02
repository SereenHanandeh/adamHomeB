
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "يجب تسجيل الدخول أولًا"
            });
        }

        const token = authHeader.split(" ")[1];

        let decoded;

        try {
            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET,
                {
                    issuer: "adam-home-api",
                    audience: "adam-home-admin"
                }
            );
        } catch {
            return res.status(401).json({
                success: false,
                message: "الجلسة غير صالحة أو انتهت، سجلي الدخول مجددًا"
            });
        }

        const result = await pool.query(
            `SELECT id, name, email, role, is_active
             FROM users
             WHERE id = $1`,
            [decoded.userId]
        );

        const user = result.rows[0];

        if (!user || !user.is_active) {
            return res.status(401).json({
                success: false,
                message: "الحساب غير نشط"
            });
        }

        req.user = {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        };

        next();

    } catch (error) {
        next(error);
    }
};

const requireAdmin = (req, res, next) => {
    if (
        !req.user ||
        !["admin", "super_admin"].includes(req.user.role)
    ) {
        return res.status(403).json({
            success: false,
            message: "ليس لديك صلاحية لتنفيذ هذه العملية"
        });
    }

    next();
};

const requireSuperAdmin = (req, res, next) => {
    if (req.user?.role !== "super_admin") {
        return res.status(403).json({
            success: false,
            message: "هذه العملية متاحة للمدير الرئيسي فقط"
        });
    }

    next();
};

module.exports = {
    authenticateToken,
    requireAdmin,
    requireSuperAdmin
};