const db = require('../config/db');

exports.getAllFoods = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT f.*, c.category_name 
      FROM foods f
      LEFT JOIN categories c ON f.category_id = c.id
      WHERE f.is_available = true
      ORDER BY c.id, f.id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getFoodById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query('SELECT * FROM foods WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Food not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const result = await db.query("SELECT * FROM categories WHERE status = 'active' ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
