const db = require('../config/db');
const { v4: uuidv4 } = require('uuid'); // Need to install uuid

exports.createOrder = async (req, res) => {
  const { customer_name, phone, email, address, payment_method, cart_items, total_amount, user_id } = req.body;
  
  if (!cart_items || cart_items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  // Generate unique order number
  const order_number = 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase();

  try {
    await db.query('BEGIN');

    // Insert order
    const orderResult = await db.query(
      `INSERT INTO orders (order_number, customer_name, phone, email, address, total_amount, payment_method, user_id) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, order_number`,
      [order_number, customer_name, phone, email, address, total_amount, payment_method, user_id || null]
    );

    const orderId = orderResult.rows[0].id;

    // Log initial status
    await db.query(
      "INSERT INTO order_status_history (order_id, status, updated_by) VALUES ($1, 'Pending', 'system')",
      [orderId]
    );

    // Insert order items and update inventory
    for (const item of cart_items) {
      // Check stock
      const foodCheck = await db.query('SELECT available_stock FROM foods WHERE id = $1', [item.id]);
      if (foodCheck.rows.length === 0 || foodCheck.rows[0].available_stock < item.quantity) {
        throw new Error(`Insufficient stock for food ID ${item.id}`);
      }

      await db.query(
        `INSERT INTO order_items (order_id, food_id, quantity, unit_price, subtotal)
         VALUES ($1, $2, $3, $4, $5)`,
        [orderId, item.id, item.quantity, item.price, item.quantity * item.price]
      );

      // Deduct inventory
      await db.query(
        'UPDATE foods SET available_stock = available_stock - $1 WHERE id = $2',
        [item.quantity, item.id]
      );
    }

    await db.query('COMMIT');
    res.status(201).json({ 
      message: 'Order created successfully', 
      order_number: orderResult.rows[0].order_number 
    });
  } catch (err) {
    await db.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: err.message || 'Server error' });
  }
};

exports.getOrderStatus = async (req, res) => {
  try {
    const { order_number } = req.params;
    const result = await db.query('SELECT order_status, payment_status FROM orders WHERE order_number = $1', [order_number]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
