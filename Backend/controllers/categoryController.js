
const pool = require("../config/db");

const getCategories = async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT
                c.*,
                COUNT(p.id) FILTER (
                    WHERE p.is_active = TRUE
                )::int AS products_count
             FROM categories c
             LEFT JOIN products p
                ON p.category_id = c.id
             WHERE c.is_active = TRUE
             GROUP BY c.id
             ORDER BY c.sort_order, c.id`
        );

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        next(error);
    }
};

const getAdminCategories = async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT
                c.*,
                COUNT(p.id)::int AS products_count
             FROM categories c
             LEFT JOIN products p
                ON p.category_id = c.id
             GROUP BY c.id
             ORDER BY c.sort_order, c.id`
        );

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        next(error);
    }
};

const getCategoryById = async (req, res, next) => {
    try {
        const result = await pool.query(
            `SELECT *
             FROM categories
             WHERE id = $1 AND is_active = TRUE`,
            [req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: "القسم غير موجود"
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

const createCategory = async (req, res, next) => {
    try {
        const { name, description, image_url, sort_order } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "اسم القسم مطلوب"
            });
        }

        const result = await pool.query(
            `INSERT INTO categories
                (name, description, image_url, sort_order)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                name.trim(),
                description || null,
                image_url || null,
                Number(sort_order) || 0
            ]
        );

        res.status(201).json({
            success: true,
            message: "تمت إضافة القسم",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

const updateCategory = async (req, res, next) => {
    try {
        const { name, description, image_url, sort_order, is_active } = req.body;

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "اسم القسم مطلوب"
            });
        }

        const result = await pool.query(
            `UPDATE categories SET
                name = $1,
                description = $2,
                image_url = $3,
                sort_order = $4,
                is_active = $5,
                updated_at = NOW()
             WHERE id = $6
             RETURNING *`,
            [
                name.trim(),
                description || null,
                image_url || null,
                Number(sort_order) || 0,
                is_active !== false,
                req.params.id
            ]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: "القسم غير موجود"
            });
        }

        res.json({
            success: true,
            message: "تم تعديل القسم",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};

const deleteCategory = async (req, res, next) => {
    try {
        const result = await pool.query(
            `UPDATE categories
             SET is_active = FALSE,
                 updated_at = NOW()
             WHERE id = $1
             RETURNING id`,
            [req.params.id]
        );

        if (!result.rows.length) {
            return res.status(404).json({
                success: false,
                message: "القسم غير موجود"
            });
        }

        res.json({
            success: true,
            message: "تم إخفاء القسم"
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCategories,
    getAdminCategories,
    getCategoryById,
    createCategory,
    updateCategory,
    deleteCategory
};