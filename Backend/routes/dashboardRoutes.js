
const express = require("express");
const router = express.Router();

const { getDashboardStats } =
  require("../controllers/dashboardController");

const {
  authenticateToken,
  requireAdmin,
} = require("../middleware/authMiddleware");



router.get(
  "/",
  authenticateToken,
  requireAdmin,
  getDashboardStats
);

module.exports = router;
