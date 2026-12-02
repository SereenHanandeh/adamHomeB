
require("dotenv").config();

const pool = require("./config/db");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer.trim()));
  });
}

async function resetSuperAdminPassword() {
  try {
    const email = (
      await ask("البريد الإلكتروني للمدير: ")
    ).toLowerCase();

    const password = await ask("كلمة المرور الجديدة: ");
    const confirmPassword = await ask("أعيدي كلمة المرور: ");

    if (!email || !password || !confirmPassword) {
      throw new Error("جميع الحقول مطلوبة.");
    }

    if (password.length < 10) {
      throw new Error(
        "كلمة المرور يجب أن تكون 10 أحرف على الأقل."
      );
    }

    if (password !== confirmPassword) {
      throw new Error("كلمتا المرور غير متطابقتين.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `UPDATE users
       SET password_hash = $1
       WHERE LOWER(email) = LOWER($2)
         AND role = $3
       RETURNING id, name, email, role`,
      [passwordHash, email, "super_admin"]
    );

    if (result.rowCount === 0) {
      throw new Error(
        "لم يتم العثور على حساب مدير أعلى بهذا البريد."
      );
    }

    console.log("\nتم تغيير كلمة المرور بنجاح!");
    console.table(result.rows);
    console.log("يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.");
  } catch (error) {
    console.error("\nتعذر تغيير كلمة المرور:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await pool.end();
  }
}

resetSuperAdminPassword();
