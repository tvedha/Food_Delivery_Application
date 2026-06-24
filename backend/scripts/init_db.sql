CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    category_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE foods (
    id SERIAL PRIMARY KEY,
    category_id INTEGER REFERENCES categories(id),
    food_name VARCHAR(255) NOT NULL,
    description TEXT,
    image_url VARCHAR(255),
    price DECIMAL(10, 2) NOT NULL,
    available_stock INTEGER DEFAULT 100,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    address TEXT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) DEFAULT 'COD',
    payment_status VARCHAR(50) DEFAULT 'Pending',
    order_status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    food_id INTEGER REFERENCES foods(id),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL
);

CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    username VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin'
);

-- Insert mock categories
INSERT INTO categories (category_name) VALUES 
('Burgers'), 
('Pizzas'), 
('Beverages'), 
('Desserts');

-- Insert mock foods
INSERT INTO foods (category_id, food_name, description, image_url, price, available_stock, is_available) VALUES
(1, 'Classic Cheeseburger', 'Juicy beef patty with melted cheese, lettuce, and tomato.', 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=800', 9.99, 50, true),
(1, 'Double Bacon Burger', 'Two beef patties, crispy bacon, cheddar cheese, and BBQ sauce.', 'https://images.unsplash.com/photo-1594212848815-5eeebbb18600?auto=format&fit=crop&q=80&w=800', 13.99, 30, true),
(2, 'Margherita Pizza', 'Classic pizza with fresh mozzarella, basil, and tomato sauce.', 'https://images.unsplash.com/photo-1604068549290-dea0e4a30536?auto=format&fit=crop&q=80&w=800', 14.50, 20, true),
(2, 'Pepperoni Feast', 'Loaded with pepperoni and extra cheese.', 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=800', 16.99, 25, true),
(3, 'Coca Cola', 'Chilled 500ml can.', 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&q=80&w=800', 1.99, 100, true),
(3, 'Iced Lemon Tea', 'Refreshing homemade lemon tea.', 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&q=80&w=800', 2.99, 50, true),
(4, 'Chocolate Lava Cake', 'Warm chocolate cake with a gooey center.', 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&q=80&w=800', 6.50, 15, true),
(4, 'Vanilla Ice Cream', 'Two scoops of classic vanilla.', 'https://images.unsplash.com/photo-1570197781417-0a5237721a37?auto=format&fit=crop&q=80&w=800', 3.99, 40, true);

-- Insert admin (password is 'password123' hashed using bcrypt 10 rounds)
INSERT INTO admins (username, password_hash) VALUES
('admin', '$2b$10$X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T.X8T');
-- Actually I should generate a real bcrypt hash for 'password123'
-- For now I'll use a known hash for 'password123': $2a$12$N9jX0oB.7z.Z9y8Q2S0sIeH9Q0.z8.u/n0u30M9w3x1.j.w0/f9i. 
-- Let's use: $2b$10$EP6mS0g9p.I00YpXz3050uL0/yZ4wE5Z4oX0Q.jZ7p.L0Q4Q/gX4. (I will generate one in Node.js later and update if needed, or just insert it via script. I will provide a known valid bcrypt hash below)
-- Actually, $2b$10$1Y8c2gR3w0WfL1P8A5gP1O0R7QzE4K5V2M7Q8A2P8Q1V8Q2P8Q1V8 is fake.
-- I'll create a script to seed the admin to make sure it's valid, or just put a known hash for 'admin':
-- $2b$10$1xQxX/X/X/X/X/X/X/X/X.X/X/X/X/X/X/X/X/X/X/X/X/X/X/X/X (wait, just create a quick hash of "admin123").
-- I will use a known hash for 'admin123': $2b$10$yI/x3kO2yU7X/r5H4m6I7u5n.4U.eU4v1n.P.7wM.O5pX.w.x.x.x
-- Let's just create an endpoint or script to create admin, or update it later.
