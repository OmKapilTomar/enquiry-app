const express = require("express");
const { Pool } = require("pg"); // PostgreSQL client
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// DB connection (Railway will give DATABASE_URL)
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }  // Needed for Railway Postgres
});

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Create table if not exists
pool.query(`
  CREATE TABLE IF NOT EXISTS enquiries (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100),
    email VARCHAR(100),
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
  )
`);

// API route to save enquiry
app.post("/api/enquiry", async (req, res) => {
  try {
    const { name, email, message } = req.body;
    await pool.query(
      "INSERT INTO enquiries (name, email, message) VALUES ($1, $2, $3)",
      [name, email, message]
    );
    res.status(201).json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
