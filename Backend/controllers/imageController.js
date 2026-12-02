
const pool = require("../config/db");
const cloudinary = require("../config/cloudinary");

const validId = (id) =>
  /^\d+$/.test(String(id)) && Number(id) > 0;

const uploadBufferToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "adam-home/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

const deleteCloudinaryImages = async (images) => {
  await Promise.allSettled(
    images.map((image) =>
      cloudinary.uploader.destroy(image.public_id)
    )
  );
};

// رفع صور منتج
const uploadProductImages = async (req, res, next) => {
  const client = await pool.connect();
  const uploadedImages = [];
  let transactionStarted = false;

  try {
    const { productId } = req.params;

    if (!validId(productId)) {
      return res.status(400).json({
        success: false,
        message: "رقم المنتج غير صحيح",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "اختاري صورة واحدة على الأقل",
      });
    }

    const product = await client.query(
      "SELECT id FROM products WHERE id = $1",
      [productId]
    );

    if (product.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "المنتج غير موجود",
      });
    }

    // رفع الصور إلى Cloudinary
    for (const file of req.files) {
      const result = await uploadBufferToCloudinary(
        file.buffer
      );

      uploadedImages.push({
        image_url: result.secure_url,
        public_id: result.public_id,
      });
    }

    // حفظ روابط الصور في قاعدة البيانات
    await client.query("BEGIN");
    transactionStarted = true;

    const insertedImages = [];

    for (let i = 0; i < uploadedImages.length; i++) {
      const image = uploadedImages[i];

      const result = await client.query(
        `INSERT INTO product_images
          (product_id, image_url, public_id, sort_order)
         VALUES ($1, $2, $3, $4)
         RETURNING id, product_id, image_url, public_id, sort_order`,
        [
          productId,
          image.image_url,
          image.public_id,
          i,
        ]
      );

      insertedImages.push(result.rows[0]);
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return res.status(201).json({
      success: true,
      message: "تم رفع الصور بنجاح",
      images: insertedImages,
    });
  } catch (error) {
    if (transactionStarted) {
      try {
        await client.query("ROLLBACK");
      } catch (rollbackError) {
        console.error("ROLLBACK ERROR:", rollbackError);
      }
    }

    // تنظيف الصور إذا فشل حفظها في قاعدة البيانات
    await deleteCloudinaryImages(uploadedImages);

    return next(error);
  } finally {
    client.release();
  }
};

// جلب صور منتج
const getProductImages = async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!validId(productId)) {
      return res.status(400).json({
        success: false,
        message: "رقم المنتج غير صحيح",
      });
    }

    const result = await pool.query(
      `SELECT id, product_id, image_url, sort_order
       FROM product_images
       WHERE product_id = $1
       ORDER BY sort_order ASC, id ASC`,
      [productId]
    );

    return res.json({
      success: true,
      images: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

// حذف صورة
const deleteProductImage = async (req, res, next) => {
  try {
    const { imageId } = req.params;

    if (!validId(imageId)) {
      return res.status(400).json({
        success: false,
        message: "رقم الصورة غير صحيح",
      });
    }

    const result = await pool.query(
      `SELECT id, public_id
       FROM product_images
       WHERE id = $1`,
      [imageId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        message: "الصورة غير موجودة",
      });
    }

    const image = result.rows[0];

    if (image.public_id) {
      await cloudinary.uploader.destroy(image.public_id);
    }

    await pool.query(
      "DELETE FROM product_images WHERE id = $1",
      [imageId]
    );

    return res.json({
      success: true,
      message: "تم حذف الصورة بنجاح",
    });
  } catch (error) {
    next(error);
  }
};

// رفع صورة تصنيف إلى Cloudinary
const uploadCategoryImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "اختاري صورة للتصنيف",
      });
    }

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "adam-home/categories",
          resource_type: "image",
        },
        (error, uploadedImage) => {
          if (error) return reject(error);
          resolve(uploadedImage);
        }
      );

      stream.end(req.file.buffer);
    });

    return res.status(201).json({
      success: true,
      message: "تم رفع صورة التصنيف بنجاح",
      data: {
        image_url: result.secure_url,
        public_id: result.public_id,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
    uploadProductImages,
    getProductImages,
    deleteProductImage,
    uploadCategoryImage
};
