
const pool = require("../config/db");

const getDashboardStats = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT
        (SELECT COUNT(*)
         FROM products
         WHERE is_active = TRUE) AS active_products,

        (SELECT COUNT(*)
         FROM products
         WHERE is_active = FALSE) AS inactive_products,

        (SELECT COUNT(*)
         FROM categories
         WHERE is_active = TRUE) AS active_categories,

        (SELECT COUNT(*)
         FROM products
         WHERE is_active = TRUE
           AND COALESCE(stock_quantity, 0) <= 5)
          AS low_stock_products,

        (SELECT COUNT(*)
         FROM products
         WHERE is_active = TRUE
           AND is_featured = TRUE) AS featured_products
    `);

    const stats = result.rows[0];

    return res.status(200).json({
      message: "تم جلب إحصائيات لوحة التحكم",
      stats: {
        activeProducts: Number(stats.active_products),
        inactiveProducts: Number(stats.inactive_products),
        activeCategories: Number(stats.active_categories),
        lowStockProducts: Number(stats.low_stock_products),
        featuredProducts: Number(stats.featured_products),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
