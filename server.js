const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// Create table if not exists
pool.query(`
CREATE TABLE IF NOT EXISTS leads (
  id SERIAL PRIMARY KEY,
  name TEXT,
  phone TEXT,
  email TEXT,
  product TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`);

// API to save lead
app.post("/api/submit-quote", async (req, res) => {
  const { name, phone, email, product } = req.body;

  try {
    await pool.query(
      "INSERT INTO leads (name, phone, email, product) VALUES ($1,$2,$3,$4)",
      [name, phone, email, product]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Error saving lead");
  }
});

// API to get leads (CRM)
app.get("/api/leads", async (req, res) => {
  const result = await pool.query("SELECT * FROM leads ORDER BY created_at DESC");
  res.json(result.rows);
});

app.listen(10000, () => console.log("Server running"));
