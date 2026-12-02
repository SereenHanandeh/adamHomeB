
const express = require("express");
const router = express.Router();

const controller = require("../controllers/categoryController");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");

// عام
router.get("/", controller.getCategories);
router.get("/:id", controller.getCategoryById);

// إدارة الأقسام
router.get(
    "/admin/all",
    authenticateToken,
    requireAdmin,
    controller.getAdminCategories
);

router.post(
    "/",
    authenticateToken,
    requireAdmin,
    controller.createCategory
);

router.put(
    "/:id",
    authenticateToken,
    requireAdmin,
    controller.updateCategory
);

router.delete(
    "/:id",
    authenticateToken,
    requireAdmin,
    controller.deleteCategory
);

module.exports = router;