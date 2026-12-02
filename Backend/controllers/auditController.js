
const pool = require("../config/db");

const getAuditLogs = async (req, res, next) => {
  try {
    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 20)
    );

    const offset = (page - 1) * limit;

    const result = await pool.query(
      `SELECT
         l.id,
         l.admin_id,
         l.product_id,
         l.action,
         l.details,
         l.created_at,
         u.name AS admin_name,
         p.name AS product_name
       FROM product_audit_logs l
       LEFT JOIN users u ON u.id = l.admin_id
       LEFT JOIN products p ON p.id = l.product_id
       ORDER BY l.created_at DESC, l.id DESC
       LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const countResult = await pool.query(
      "SELECT COUNT(*) FROM product_audit_logs"
    );

    const total = Number(countResult.rows[0].count);

    return res.json({
      logs: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAuditLogs };
