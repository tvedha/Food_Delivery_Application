import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import AdminLayout from '../../components/admin/AdminLayout';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const fetchOrders = async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) return;
    try {
      const response = await axios.get('http://localhost:5000/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(response.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrderDetails = async (id) => {
    try {
      const token = localStorage.getItem('admin_token');
      const response = await axios.get(`http://localhost:5000/api/admin/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSelectedOrder(response.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const token = localStorage.getItem('admin_token');
      await axios.put(`http://localhost:5000/api/admin/orders/${id}/status`, { order_status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchOrders();
      if (selectedOrder && selectedOrder.id === id) {
        fetchOrderDetails(id);
      }
    } catch (err) {
      console.error('Failed to update status');
    }
  };

  // Compute filtered orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchesSearch = o.order_number.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            o.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            o.phone.includes(searchQuery);
      const matchesStatus = statusFilter === 'All' || o.order_status === statusFilter;
      const matchesPayment = paymentFilter === 'All' || o.payment_method === paymentFilter;
      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, searchQuery, statusFilter, paymentFilter]);

  // Compute stats
  const stats = useMemo(() => {
    const counts = { Total: 0, Pending: 0, Confirmed: 0, Preparing: 0, Ready: 0, Completed: 0, Cancelled: 0 };
    orders.forEach(o => {
      counts.Total++;
      if (counts[o.order_status] !== undefined) counts[o.order_status]++;
      else if (o.order_status === 'Delivered') counts.Completed++; // Mapping delivered to completed for stats
    });
    return counts;
  }, [orders]);

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setPaymentFilter('All');
  };

  const getStatusBadgeClass = (status) => {
    const map = {
      'Pending': 'admin-badge-pending',
      'Confirmed': 'admin-badge-confirmed',
      'Preparing': 'admin-badge-preparing',
      'Ready': 'admin-badge-ready',
      'Out for Delivery': 'admin-badge-delivery',
      'Delivered': 'admin-badge-completed',
      'Completed': 'admin-badge-completed',
      'Cancelled': 'admin-badge-cancelled'
    };
    return `admin-badge ${map[status] || 'admin-badge-pending'}`;
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return (
      <div>
        <div>{d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
        <div style={{fontSize: '0.75rem', color: '#888'}}>{d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short', year: 'numeric'})}</div>
      </div>
    );
  };

  return (
    <AdminLayout active="orders">
      
      {/* Header section */}
      <div className="admin-page-header">
        <div>
          <h1>Order Management</h1>
          <p>Manage and track all customer orders</p>
        </div>
        <div className="admin-page-actions flex gap-sm">
          <button className="admin-btn-outline" onClick={fetchOrders}>
            <span className="icon">↻</span> Refresh
          </button>
          <button className="admin-btn-export">
            <span className="icon">📤</span> Export Orders
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="admin-stats-row">
        <div className="admin-stat-card border-none">
          <div className="stat-title">Total Orders</div>
          <div className="stat-value">{stats.Total}</div>
          <div className="stat-subtitle">Today</div>
        </div>
        <div className="admin-stat-card border-pending">
          <div className="stat-title color-pending">Pending</div>
          <div className="stat-value">{stats.Pending}</div>
          <div className="stat-subtitle">Awaiting action</div>
        </div>
        <div className="admin-stat-card border-confirmed">
          <div className="stat-title color-confirmed">Confirmed</div>
          <div className="stat-value">{stats.Confirmed}</div>
          <div className="stat-subtitle">Accepted orders</div>
        </div>
        <div className="admin-stat-card border-preparing">
          <div className="stat-title color-preparing">Preparing</div>
          <div className="stat-value">{stats.Preparing}</div>
          <div className="stat-subtitle">Being prepared</div>
        </div>
        <div className="admin-stat-card border-ready">
          <div className="stat-title color-ready">Ready</div>
          <div className="stat-value">{stats.Ready}</div>
          <div className="stat-subtitle">Ready for delivery</div>
        </div>
        <div className="admin-stat-card border-completed">
          <div className="stat-title color-completed">Completed</div>
          <div className="stat-value">{stats.Completed}</div>
          <div className="stat-subtitle">Completed today</div>
        </div>
        <div className="admin-stat-card border-cancelled">
          <div className="stat-title color-cancelled">Cancelled</div>
          <div className="stat-value text-danger">{stats.Cancelled}</div>
          <div className="stat-subtitle">Cancelled today</div>
        </div>
      </div>

      {/* Filters row */}
      <div className="admin-filters-row">
        <input 
          type="text" 
          placeholder="Search by Order ID, Customer, Phone..." 
          className="admin-filter-input search"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
        />
        <select className="admin-filter-input" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Preparing">Preparing</option>
          <option value="Ready">Ready</option>
          <option value="Out for Delivery">Out for Delivery</option>
          <option value="Delivered">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
        <div className="admin-filter-input date-range" style={{color: '#888'}}>
          Select Date Range 📅
        </div>
        <select className="admin-filter-input" value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}>
          <option value="All">All Payment Types</option>
          <option value="COD">Cash on Delivery</option>
          <option value="Online">Online</option>
        </select>
        <button className="admin-filter-clear" onClick={clearFilters}>
          <span className="icon">▤</span> Clear Filters
        </button>
      </div>

      <div className="admin-main-content">
        {/* Table */}
        <div className="admin-table-container">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Total</th>
                <th>Time</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map(order => (
                <tr key={order.id} className={selectedOrder?.id === order.id ? 'active-row' : ''}>
                  <td className="font-medium">{order.order_number}</td>
                  <td>{order.customer_name}</td>
                  <td>{order.phone}</td>
                  <td><span className={getStatusBadgeClass(order.order_status)}>{order.order_status.toUpperCase()}</span></td>
                  <td>{order.payment_method}</td>
                  <td>₹{Number(order.total_amount).toFixed(2)}</td>
                  <td>{formatTime(order.created_at)}</td>
                  <td>
                    <div className="flex gap-xs">
                      <button className="admin-icon-btn" onClick={() => fetchOrderDetails(order.id)}>👁</button>
                      <button className="admin-icon-btn">⋮</button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="8" style={{textAlign: 'center', padding: '20px'}}>No orders found</td>
                </tr>
              )}
            </tbody>
          </table>
          
          <div className="admin-pagination">
            <span>Showing 1 to {filteredOrders.length} of {orders.length} orders</span>
            {/* Pagination placeholder */}
            <div className="pagination-controls">
              <button disabled>|&lt;</button>
              <button disabled>&lt;</button>
              <button className="active">1</button>
              <button>2</button>
              <button>3</button>
              <span>...</span>
              <button>16</button>
              <button>&gt;</button>
              <button>&gt;|</button>
              <select><option>10 / page</option></select>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        {selectedOrder && (
          <div className="admin-order-details-panel">
            <div className="panel-header">
              <h3>Order {selectedOrder.order_number}</h3>
              <button className="close-btn" onClick={() => setSelectedOrder(null)}>✕</button>
            </div>
            
            <div className="panel-content">
              <div className="details-section">
                <h4>Customer Details</h4>
                <p><strong>Name:</strong> {selectedOrder.customer_name}</p>
                <p><strong>Phone:</strong> {selectedOrder.phone}</p>
                <p><strong>Address:</strong> {selectedOrder.address}</p>
              </div>

              <div className="details-section">
                <h4>Order Items</h4>
                <table className="order-items-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th className="text-center">Qty</th>
                      <th className="text-right">Price</th>
                      <th className="text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map(item => (
                      <tr key={item.id}>
                        <td>{item.food_name}</td>
                        <td className="text-center">{item.quantity}</td>
                        <td className="text-right">₹{Number(item.unit_price).toFixed(2)}</td>
                        <td className="text-right">₹{Number(item.subtotal).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan="3">Subtotal</td>
                      <td className="text-right">₹{Number(selectedOrder.total_amount).toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td colSpan="3">Delivery Charge</td>
                      <td className="text-right">₹0.00</td>
                    </tr>
                    <tr className="font-bold">
                      <td colSpan="3">Total</td>
                      <td className="text-right">₹{Number(selectedOrder.total_amount).toFixed(2)}</td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              <div className="details-section order-info">
                <h4>Order Information</h4>
                <div className="info-grid">
                  <span>Payment Method</span>
                  <span>{selectedOrder.payment_method}</span>
                  <span>Payment Status</span>
                  <span className={getStatusBadgeClass(selectedOrder.payment_status)}>{selectedOrder.payment_status.toUpperCase()}</span>
                  <span>Order Type</span>
                  <span>Delivery</span>
                  <span>Order Status</span>
                  <span className={getStatusBadgeClass(selectedOrder.order_status)}>{selectedOrder.order_status.toUpperCase()}</span>
                  <span>Order Time</span>
                  <span>{new Date(selectedOrder.created_at).toLocaleString()}</span>
                </div>
              </div>

              <div className="details-section update-status-section">
                <h4>Update Order Status</h4>
                <div className="status-buttons-grid">
                  {['Pending', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'].map(status => {
                    const isActive = selectedOrder.order_status === status;
                    let btnClass = 'status-btn ';
                    
                    if (status === 'Pending') btnClass += isActive ? 'btn-pending-active' : 'btn-pending-outline';
                    else if (status === 'Confirmed') btnClass += isActive ? 'btn-confirmed-active' : 'btn-confirmed-outline';
                    else if (status === 'Preparing') btnClass += isActive ? 'btn-preparing-active' : 'btn-preparing-outline';
                    else if (status === 'Ready') btnClass += isActive ? 'btn-ready-active' : 'btn-ready-outline';
                    else if (status === 'Out for Delivery') btnClass += isActive ? 'btn-delivery-active' : 'btn-delivery-outline';
                    else if (status === 'Delivered') btnClass += isActive ? 'btn-completed-active' : 'btn-completed-outline';

                    return (
                      <button 
                        key={status}
                        className={btnClass}
                        onClick={() => handleStatusChange(selectedOrder.id, status)}
                      >
                        {status === 'Delivered' ? 'Completed' : status}
                      </button>
                    )
                  })}
                </div>
                <button 
                  className="cancel-order-btn mt-lg"
                  onClick={() => handleStatusChange(selectedOrder.id, 'Cancelled')}
                >
                  Cancel Order
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default Orders;
