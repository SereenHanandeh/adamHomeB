
const express = require("express");
const router = express.Router();

const upload = require("../middleware/uploadMiddleware");

const {
    uploadProductImages,
    getProductImages,
    deleteProductImage,
    uploadCategoryImage
} = require("../controllers/imageController");

const {
    authenticateToken,
    requireAdmin
} = require("../middleware/authMiddleware");




// عرض صور المنتج - متاح للجميع
router.get(
    "/product/:productId",
    getProductImages
);

router.post(
    "/product/:productId",
    authenticateToken,
    requireAdmin,
    upload.array("images", 5),
    uploadProductImages
);

// حذف صورة - للمدير فقط
router.delete(
    "/:imageId",
    authenticateToken,
    requireAdmin,
    deleteProductImage
);

router.post(
  "/category",
  authenticateToken,
  requireAdmin,
  upload.single("image"),
  uploadCategoryImage
);

module.exports = router;
