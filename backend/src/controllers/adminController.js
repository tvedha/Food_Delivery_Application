const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
  const { username, password } = req.body;
  try {
    const result = await db.query('SELECT * FROM admins WHERE username = $1', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const admin = result.rows[0];
    const isMatch = await bcrypt.compare(password, admin.password_hash);
    
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: admin.id, role: admin.role }, 
      process.env.JWT_SECRET, 
      { expiresIn: '1d' }
    );

    res.json({ token, username: admin.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getOrders = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM orders ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const orderResult = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    
    if (orderResult.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const itemsResult = await db.query(`
      SELECT oi.*, f.food_name, f.image_url 
      FROM order_items oi
      JOIN foods f ON oi.food_id = f.id
      WHERE oi.order_id = $1
    `, [id]);

    res.json({
      ...orderResult.rows[0],
      items: itemsResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status } = req.body;
    
    const validStatuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered', 'Cancelled'];
    if (!validStatuses.includes(order_status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    await db.query('UPDATE orders SET order_status = $1 WHERE id = $2', [order_status, id]);
    
    // Log history
    await db.query(
      "INSERT INTO order_status_history (order_id, status, updated_by) VALUES ($1, $2, 'admin')",
      [id, order_status]
    );

    res.json({ message: 'Order status updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalOrders = await db.query('SELECT COUNT(*) FROM orders');
    const pendingOrders = await db.query("SELECT COUNT(*) FROM orders WHERE order_status = 'Pending'");
    const completedOrders = await db.query("SELECT COUNT(*) FROM orders WHERE order_status = 'Completed'");
    const revenue = await db.query("SELECT SUM(total_amount) FROM orders WHERE order_status = 'Completed'");

    res.json({
      totalOrders: parseInt(totalOrders.rows[0].count),
      pendingOrders: parseInt(pendingOrders.rows[0].count),
      completedOrders: parseInt(completedOrders.rows[0].count),
      revenue: revenue.rows[0].sum ? parseFloat(revenue.rows[0].sum) : 0
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const registeredUsers = await db.query('SELECT id, full_name as name, email, mobile_number as phone, created_at, \'Registered\' as type FROM users');
    
    const guestUsers = await db.query(`
      SELECT DISTINCT customer_name as name, email, phone, MIN(created_at) as created_at, 'Guest' as type 
      FROM orders 
      WHERE user_id IS NULL 
      GROUP BY customer_name, email, phone
    `);

    const allUsers = [...registeredUsers.rows, ...guestUsers.rows].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    res.json(allUsers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
