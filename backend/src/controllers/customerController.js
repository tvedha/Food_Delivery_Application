const db = require('../config/db');
const bcrypt = require('bcrypt');

exports.getProfile = async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, full_name, email, mobile_number, profile_image, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateProfile = async (req, res) => {
  const { full_name, mobile_number, password } = req.body;
  try {
    let query = 'UPDATE users SET full_name = $1, mobile_number = $2, updated_at = CURRENT_TIMESTAMP';
    let params = [full_name, mobile_number];

    if (password) {
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);
      query += ', password_hash = $3';
      params.push(hash);
    }
    
    query += ` WHERE id = $${params.length + 1} RETURNING id, full_name, email, mobile_number`;
    params.push(req.user.id);

    const result = await db.query(query, params);
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getAddresses = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM user_addresses WHERE user_id = $1 ORDER BY is_default DESC, id DESC', [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.addAddress = async (req, res) => {
  const { address_name, street, city, state, postal_code, landmark, is_default } = req.body;
  try {
    if (is_default) {
      await db.query('UPDATE user_addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    }
    const result = await db.query(
      `INSERT INTO user_addresses (user_id, address_name, street, city, state, postal_code, landmark, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [req.user.id, address_name, street, city, state, postal_code, landmark, is_default || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateAddress = async (req, res) => {
  const { id } = req.params;
  const { address_name, street, city, state, postal_code, landmark, is_default } = req.body;
  try {
    if (is_default) {
      await db.query('UPDATE user_addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    }
    const result = await db.query(
      `UPDATE user_addresses SET address_name = $1, street = $2, city = $3, state = $4, postal_code = $5, landmark = $6, is_default = $7
       WHERE id = $8 AND user_id = $9 RETURNING *`,
      [address_name, street, city, state, postal_code, landmark, is_default, id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Address not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteAddress = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM user_addresses WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    res.json({ message: 'Address deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};
