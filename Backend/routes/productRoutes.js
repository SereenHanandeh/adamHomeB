
const express = require("express");
const router = express.Router();

const controller = require("../controllers/productController");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");

// المسارات العامة
router.get("/", controller.getProducts);
router.get("/featured", controller.getFeaturedProducts);

router.get(
    "/admin/all",
    authenticateToken,
    requireAdmin,
    controller.getAdminProducts
);

router.post(
    "/",
    authenticateToken,
    requireAdmin,
    controller.createProduct
);

router.put(
    "/:id",
    authenticateToken,
    requireAdmin,
    controller.updateProduct
);

router.delete(
    "/:id",
    authenticateToken,
    requireAdmin,
    controller.deleteProduct
);

router.put(
    "/:id/restore",
    authenticateToken,
    requireAdmin,
    controller.restoreProduct
);

// التفاصيل العامة في النهاية
router.get("/:id", controller.getProductById);

module.exports = router;