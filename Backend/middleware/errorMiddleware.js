
const notFound = (req, res, next) => {
  res.status(404).json({
    message: `المسار غير موجود: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  console.error(err.stack || err.message);

  if (res.headersSent) {
    return next(err);
  }

  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || "حدث خطأ داخلي في الخادم";

  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    message = "حجم الصورة يتجاوز الحد المسموح";
  } else if (err.code === "LIMIT_FILE_COUNT") {
    statusCode = 400;
    message = "عدد الصور يتجاوز الحد المسموح";
  } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
    statusCode = 400;
    message = "اسم حقل الصور غير صحيح أو عدد الملفات زائد";
  } else if (err.code === "23505") {
    statusCode = 409;
    message = "هذه البيانات موجودة مسبقًا";
  } else if (err.code === "23503") {
    statusCode = 400;
    message = "تعذرت العملية بسبب ارتباط البيانات بسجل آخر";
  } else if (err.code === "22P02") {
    statusCode = 400;
    message = "صيغة إحدى القيم غير صحيحة";
  }

  if (statusCode >= 500) {
    message = "حدث خطأ داخلي في الخادم";
  }

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV !== "production"
      ? { error: err.message }
      : {}),
  });
};

module.exports = {
  notFound,
  errorHandler,
};
