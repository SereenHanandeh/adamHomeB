
const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "البريد الإلكتروني وكلمة المرور مطلوبان"
            });
        }

        const result = await pool.query(
            `SELECT id, name, email, password_hash, role, is_active
             FROM users
             WHERE LOWER(email) = LOWER($1)`,
            [email.trim()]
        );

        const user = result.rows[0];

        if (
            !user ||
            !user.is_active ||
            !["admin", "super_admin"].includes(user.role)
        ) {
            return res.status(401).json({
                success: false,
                message: "البريد الإلكتروني أو كلمة المرور غير صحيحة"
            });
        }

        const validPassword = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!validPassword) {
            return res.status(401).json({
                success: false,
                message: "البريد الإلكتروني أو كلمة المرور غير صحيحة"
            });
        }

        const token = jwt.sign(
            {
                userId: user.id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "8h",
                issuer: "adam-home-api",
                audience: "adam-home-admin"
            }
        );

        res.json({
            success: true,
            message: "تم تسجيل الدخول بنجاح",
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT id, name, email, role
             FROM users
             WHERE id = $1 AND is_active = TRUE`,
            [req.user.id]
        );

        if (!result.rows.length) {
            return res.status(401).json({
                success: false,
                message: "الحساب غير موجود أو غير نشط"
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    login,
    getMe
};