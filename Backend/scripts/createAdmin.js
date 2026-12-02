
require("dotenv").config();

const pool = require("../config/db");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}


function askPassword() {
  return ask("كلمة مرور المدير: ");
}

async function createSuperAdmin() {
  try {
    const name = await ask("اسم المدير: ");
    const email = (await ask("البريد الإلكتروني: ")).toLowerCase();
    const password = await askPassword();

    if (!name || !email || !password) {
      throw new Error("جميع الحقول مطلوبة.");
    }

   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))  {
      throw new Error("البريد الإلكتروني غير صالح.");
    }

    if (password.length < 10) {
      throw new Error("كلمة المرور يجب أن تكون 10 أحرف على الأقل.");
    }

    const existing = await pool.query(
      `SELECT id FROM users WHERE LOWER(email) = LOWER($1)`,
      [email]
    );

    if (existing.rows.length > 0) {
      throw new Error(
        "هذا البريد مسجل مسبقًا. لم يتم إنشاء حساب جديد."
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users
        (name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, role, is_active`,
      [name, email, passwordHash, "super_admin", true]
    );

    console.log("\nتم إنشاء حساب المدير الأعلى بنجاح:");
    console.table(result.rows);
    console.log("يمكنك الآن تسجيل الدخول من صفحة الإدارة.");
  } catch (error) {
    console.error("\nتعذر إنشاء الحساب:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();

    if (typeof pool.end === "function") {
      await pool.end();
    }
  }
}

createSuperAdmin();
