const { Pool } = require("pg");

const pool = new Pool({
  connectionString: "postgresql://postgres:bannu@N1711@db.zivjviqblzybwmkevviv.supabase.co:5432/postgres",
  ssl: {
    rejectUnauthorized: false,
  },
});

module.exports = pool;