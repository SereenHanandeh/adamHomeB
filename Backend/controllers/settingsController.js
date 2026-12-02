
const pool = require("../config/db");

const getSettings = async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT store_name, logo_url, description,
                    phone, whatsapp, address, currency
             FROM store_settings
             ORDER BY id
             LIMIT 1`
        );

        res.json({
            success: true,
            data: result.rows[0] || null
        });

    } catch (error) {
        next(error);
    }
};

const updateSettings = async (req, res, next) => {
    try {
        const {
            store_name,
            logo_url,
            description,
            phone,
            whatsapp,
            address
        } = req.body;

        if (
            typeof store_name !== "string" ||
            !store_name.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "اسم المحل مطلوب"
            });
        }

        const result = await pool.query(
            `UPDATE store_settings SET
                store_name = $1,
                logo_url = $2,
                description = $3,
                phone = $4,
                whatsapp = $5,
                address = $6,
                updated_at = NOW()
             WHERE id = (
                SELECT id FROM store_settings
                ORDER BY id LIMIT 1
             )
             RETURNING *`,
            [
                store_name.trim(),
                logo_url || null,
                description || null,
                phone || null,
                whatsapp || null,
                address || null
            ]
        );

        res.json({
            success: true,
            message: "تم تحديث إعدادات المتجر",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getSettings,
    updateSettings
};