-- ระบบฐานข้อมูลสำหรับ I HAVE CPU MATEO (POS & E-Commerce)

-- 1. ตารางผู้ใช้งาน (พนักงานหน้าร้าน, แอดมิน, ลูกค้า)
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'customer' CHECK (role IN ('admin', 'staff', 'customer')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. ตารางสินค้า (อุปกรณ์คอมพิวเตอร์)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    sku VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(50) NOT NULL, -- เช่น CPU, GPU, MB, RAM, PSU, CASE, MONITOR
    price DECIMAL(10, 2) NOT NULL,
    cost DECIMAL(10, 2) NOT NULL,
    stock_qty INT DEFAULT 0,
    specs JSONB, -- เก็บสเปกย่อย เช่น {"socket": "AM5", "ram_type": "DDR5", "watt": 65}
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. ตารางเลข Serial Number รายชิ้น (หัวใจสำคัญของร้านคอม)
CREATE TABLE product_serials (
    id SERIAL PRIMARY KEY,
    product_id INT REFERENCES products(id) ON DELETE CASCADE,
    serial_number VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'in_stock' CHECK (status IN ('in_stock', 'reserved', 'sold', 'rma', 'defective')),
    warranty_expire_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. ตารางคำสั่งซื้อ (รวมทั้งหน้าร้าน POS และออนไลน์)
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    user_id INT REFERENCES users(id) ON DELETE SET NULL,
    channel VARCHAR(20) NOT NULL CHECK (channel IN ('POS', 'ONLINE', 'SHOPEE', 'LAZADA', 'TIKTOK')),
    total_amount DECIMAL(12, 2) NOT NULL,
    payment_method VARCHAR(30), -- CASH, QR_PROMPTPAY, CREDIT_CARD, INSTALLMENT
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'refunded')),
    order_status VARCHAR(20) DEFAULT 'processing' CHECK (order_status IN ('processing', 'shipped', 'completed', 'cancelled')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. ตารางรายการสินค้าในบิล (ผูกกับเลข S/N รายชิ้น)
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INT REFERENCES orders(id) ON DELETE CASCADE,
    product_id INT REFERENCES products(id),
    serial_id INT REFERENCES product_serials(id),
    quantity INT NOT NULL DEFAULT 1,
    unit_price DECIMAL(10, 2) NOT NULL
);

-- 6. ตารางแจ้งซ่อมและส่งเคลมสินค้า (RMA)
CREATE TABLE rma_tickets (
    id SERIAL PRIMARY KEY,
    rma_number VARCHAR(50) UNIQUE NOT NULL,
    serial_id INT REFERENCES product_serials(id),
    customer_phone VARCHAR(20) NOT NULL,
    issue_description TEXT NOT NULL,
    status VARCHAR(30) DEFAULT 'received' CHECK (status IN ('received', 'sent_to_dist', 'ready_for_pickup', 'returned')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ข้อมูลตัวอย่าง (Seed Data)
INSERT INTO products (sku, name, category, price, cost, stock_qty, specs) VALUES
('CPU-AMD-7800X3D', 'AMD Ryzen 7 7800X3D', 'CPU', 14900.00, 13200.00, 5, '{"socket": "AM5", "tdp": 120}'),
('GPU-NV-4070S', 'ASUS Dual GeForce RTX 4070 SUPER 12GB', 'GPU', 22500.00, 20100.00, 3, '{"vram": "12GB", "psu_req": 650}'),
('MB-MSI-B650', 'MSI B650M GAMING PLUS WIFI', 'MB', 5490.00, 4800.00, 8, '{"socket": "AM5", "ram_type": "DDR5"}'),
('RAM-KST-32G', 'KINGSTON FURY BEAST 32GB (16x2) DDR5 6000MHz', 'RAM', 4290.00, 3600.00, 10, '{"ram_type": "DDR5"}');