
const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DB_URL,
  ssl: process.env.DB_SSL === "true"
    ? { rejectUnauthorized: false }
    : undefined,
});

pool.on("connect", () => {
  console.log("✅ PostgreSQL connected successfully");
});

pool.on("error", (err) => {
  console.error("❌ PostgreSQL pool error:", err.message);
});

async function testDatabaseConnection() {
  try {
    const result = await pool.query("SELECT NOW()");

    console.log("✅ Database connection successful");
    console.log("🕒 Database time:", result.rows[0].now);
  } catch (error) {
    console.error("❌ Database connection failed:", error.message);
  }
}

testDatabaseConnection();

module.exports = pool;
