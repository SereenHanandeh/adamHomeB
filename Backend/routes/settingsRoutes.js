
const express = require("express");
const router = express.Router();

const controller = require("../controllers/settingsController");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");

router.get("/", controller.getSettings);

router.put(
    "/",
    authenticateToken,
    requireAdmin,
    controller.updateSettings
);

module.exports = router;