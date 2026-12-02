
const express = require("express");
const router = express.Router();

const { getAuditLogs } =
  require("../controllers/auditController");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");

router.get("/", authenticateToken, requireAdmin, getAuditLogs);

module.exports = router;
