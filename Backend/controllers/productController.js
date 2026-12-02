const pool = require("../config/db");

// ===============================
// GET ALL PRODUCTS
// ===============================
// ===============================
// GET ALL PRODUCTS
// ===============================
const getProducts = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.id,
                p.name,
                p.description,
                p.price,
                p.old_price,
                COALESCE(
                    NULLIF(p.image_url, ''),
                    (
                        SELECT pi.image_url
                        FROM product_images pi
                        WHERE pi.product_id = p.id
                        ORDER BY pi.sort_order ASC, pi.id ASC
                        LIMIT 1
                    )
                ) AS image_url,
                p.barcode,
                p.is_featured,
                p.is_active,
                p.category_id,
                c.name AS category_name,
                p.created_at
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            WHERE p.is_active = TRUE
            ORDER BY p.id DESC
        `);

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error("GET PRODUCTS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب المنتجات"
        });
    }
};

// ===============================
// GET FEATURED PRODUCTS
// ===============================
const getFeaturedProducts = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.id,
                p.name,
                p.description,
                p.price,
                p.old_price,
                p.image_url,
                p.category_id,
                c.name AS category_name
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            WHERE
                p.is_active = TRUE
                AND p.is_featured = TRUE
            ORDER BY p.id DESC
        `);

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error("GET FEATURED PRODUCTS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب المنتجات المميزة"
        });
    }
};

// ===============================
// GET PRODUCTS BY CATEGORY
// ===============================
const getProductsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;

        const result = await pool.query(
            `
            SELECT
                p.id,
                p.name,
                p.description,
                p.price,
                p.old_price,
                p.image_url,
                p.barcode,
                p.is_featured,
                p.category_id,
                c.name AS category_name
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            WHERE
                p.is_active = TRUE
                AND p.category_id = $1
            ORDER BY p.id DESC
            `,
            [categoryId]
        );

        res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error("GET CATEGORY PRODUCTS ERROR:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب منتجات القسم"
        });
    }
};

// ===============================
// GET PRODUCT BY ID
// ===============================
const getProductById = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            SELECT
                p.*,
                c.name AS category_name
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            WHERE p.id = $1
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "المنتج غير موجود"
            });
        }

        res.json({
            success: true,
            data: result.rows[0]
        });

    } catch (error) {
        console.error("GET PRODUCT ERROR:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب المنتج"
        });
    }
};

// ===============================
// CREATE PRODUCT
// ===============================
const createProduct = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            old_price,
            category_id,
            image_url,
            barcode,
            is_featured
        } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "اسم المنتج مطلوب"
            });
        }

        if (price === undefined || price === null || price === "") {
            return res.status(400).json({
                success: false,
                message: "سعر المنتج مطلوب"
            });
        }

        const result = await pool.query(
            `
            INSERT INTO products
            (
                name,
                description,
                price,
                old_price,
                category_id,
                image_url,
                barcode,
                is_featured
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
            RETURNING *
            `,
            [
                name.trim(),
                description || null,
                price,
                old_price || null,
                category_id || null,
                image_url || null,
                barcode || null,
                is_featured || false
            ]
        );

        res.status(201).json({
            success: true,
            message: "تم إضافة المنتج بنجاح",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("CREATE PRODUCT ERROR:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء إضافة المنتج"
        });
    }
};

// ===============================
// UPDATE PRODUCT
// ===============================
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            name,
            description,
            price,
            old_price,
            category_id,
            image_url,
            barcode,
            is_featured
        } = req.body;

        if (!name || name.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "اسم المنتج مطلوب"
            });
        }

        const result = await pool.query(
            `
            UPDATE products
            SET
                name = $1,
                description = $2,
                price = $3,
                old_price = $4,
                category_id = $5,
                image_url = $6,
                barcode = $7,
                is_featured = $8,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $9
            RETURNING *
            `,
            [
                name.trim(),
                description || null,
                price,
                old_price || null,
                category_id || null,
                image_url || null,
                barcode || null,
                is_featured || false,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "المنتج غير موجود"
            });
        }

        res.json({
            success: true,
            message: "تم تعديل المنتج بنجاح",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("UPDATE PRODUCT ERROR:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء تعديل المنتج"
        });
    }
};

// ===============================
// DELETE PRODUCT
// ===============================
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            `
            UPDATE products
            SET
                is_active = FALSE,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING id
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "المنتج غير موجود"
            });
        }

        res.json({
            success: true,
            message: "تم حذف المنتج بنجاح"
        });

    } catch (error) {
        console.error("DELETE PRODUCT ERROR:", error);

        res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء حذف المنتج"
        });
    }
};


/* ===============================
   GET ALL PRODUCTS FOR ADMIN
================================ */

/* ===============================
   GET ALL PRODUCTS FOR ADMIN
================================ */
const getAdminProducts = async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                p.*,
                c.name AS category_name,
                COALESCE(
                    NULLIF(p.image_url, ''),
                    (
                        SELECT pi.image_url
                        FROM product_images pi
                        WHERE pi.product_id = p.id
                        ORDER BY pi.sort_order ASC, pi.id ASC
                        LIMIT 1
                    )
                ) AS image_url
            FROM products p
            LEFT JOIN categories c
                ON p.category_id = c.id
            ORDER BY p.id DESC
        `);

        return res.json({
            success: true,
            data: result.rows
        });

    } catch (error) {
        console.error("GET ADMIN PRODUCTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء جلب منتجات لوحة الإدارة"
        });
    }
};


/* ===============================
   RESTORE PRODUCT
================================ */
const restoreProduct = async (req, res) => {
    try {
        const { id } = req.params;

        if (!/^\d+$/.test(id) || Number(id) <= 0) {
            return res.status(400).json({
                success: false,
                message: "رقم المنتج غير صحيح"
            });
        }

        const result = await pool.query(
            `
            UPDATE products
            SET
                is_active = TRUE,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $1
            RETURNING *
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "المنتج غير موجود"
            });
        }

        return res.json({
            success: true,
            message: "تمت استعادة المنتج بنجاح",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("RESTORE PRODUCT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "حدث خطأ أثناء استعادة المنتج"
        });
    }
};


module.exports = {
    getProducts,
    getFeaturedProducts,
    getProductsByCategory,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    getAdminProducts,
    restoreProduct,
};