const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { full_name, email, mobile_number, password } = req.body;
  
  try {
    // Check if user exists
    const userCheck = await db.query(
      'SELECT * FROM users WHERE email = $1 OR mobile_number = $2',
      [email, mobile_number]
    );

    if (userCheck.rows.length > 0) {
      return res.status(400).json({ error: 'User with this email or mobile number already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const newUser = await db.query(
      `INSERT INTO users (full_name, email, mobile_number, password_hash)
       VALUES ($1, $2, $3, $4) RETURNING id, full_name, email, mobile_number`,
      [full_name, email, mobile_number, password_hash]
    );

    const user = newUser.rows[0];
    const token = jwt.sign({ id: user.id, role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

exports.login = async (req, res) => {
  const { identifier, password } = req.body; // identifier can be email or mobile
  
  try {
    const result = await db.query(
      'SELECT * FROM users WHERE email = $1 OR mobile_number = $1',
      [identifier]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, role: 'customer' }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        mobile_number: user.mobile_number,
        profile_image: user.profile_image
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during login' });
  }
};
