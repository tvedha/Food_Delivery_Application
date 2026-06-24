const db = require('../config/db');

exports.getMyOrders = async (req, res) => {
  const { days } = req.query; // 7, 30, 90, etc.
  try {
    let query = 'SELECT * FROM orders WHERE user_id = $1';
    let params = [req.user.id];

    if (days) {
      query += ` AND created_at >= NOW() - INTERVAL '${parseInt(days)} days'`;
    }

    query += ' ORDER BY created_at DESC';
    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.trackOrder = async (req, res) => {
  const { id } = req.params;
  try {
    // Verify order belongs to user
    const orderResult = await db.query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [id, req.user.id]);
    if (orderResult.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    
    const order = orderResult.rows[0];

    // Get items
    const itemsResult = await db.query(`
      SELECT oi.*, f.food_name, f.image_url 
      FROM order_items oi
      JOIN foods f ON oi.food_id = f.id
      WHERE oi.order_id = $1
    `, [id]);

    // Get status history
    const historyResult = await db.query('SELECT status, updated_by, created_at FROM order_status_history WHERE order_id = $1 ORDER BY created_at ASC', [id]);

    res.json({
      ...order,
      items: itemsResult.rows,
      history: historyResult.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const totalResult = await db.query('SELECT COUNT(*) FROM orders WHERE user_id = $1', [req.user.id]);
    const pendingResult = await db.query("SELECT COUNT(*) FROM orders WHERE user_id = $1 AND order_status IN ('Pending', 'Confirmed', 'Preparing')", [req.user.id]);
    const deliveredResult = await db.query("SELECT COUNT(*) FROM orders WHERE user_id = $1 AND order_status = 'Delivered'", [req.user.id]); // Note: 'Completed' usually maps to 'Delivered' in frontend
    const cancelledResult = await db.query("SELECT COUNT(*) FROM orders WHERE user_id = $1 AND order_status = 'Cancelled'", [req.user.id]);
    
    const recentOrders = await db.query('SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC LIMIT 5', [req.user.id]);

    res.json({
      stats: {
        total: parseInt(totalResult.rows[0].count),
        pending: parseInt(pendingResult.rows[0].count),
        delivered: parseInt(deliveredResult.rows[0].count),
        cancelled: parseInt(cancelledResult.rows[0].count),
      },
      recentOrders: recentOrders.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
