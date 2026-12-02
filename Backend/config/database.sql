
-- =====================================================
-- ADAM HOME DATABASE
-- PostgreSQL
-- Database: adam_home
-- =====================================================

-- أنشئي قاعدة البيانات أول مرة فقط:
-- CREATE DATABASE adam_home;

-- بعد الاتصال بقاعدة adam_home نفذي بقية الملف

-- =====================================================
-- 1. USERS
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,

    role VARCHAR(20) NOT NULL DEFAULT 'admin'
        CHECK (role IN ('admin', 'super_admin')),

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 2. CATEGORIES
-- =====================================================

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,

    name VARCHAR(150) NOT NULL,
    description TEXT,
    image_url TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 3. PRODUCTS
-- =====================================================

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,

    name VARCHAR(200) NOT NULL,
    description TEXT,

    price NUMERIC(10,2) NOT NULL DEFAULT 0
        CHECK (price >= 0),

    old_price NUMERIC(10,2)
        CHECK (old_price IS NULL OR old_price >= 0),

    barcode VARCHAR(100),

    category_id INTEGER
        REFERENCES categories(id)
        ON DELETE SET NULL,

    image_url TEXT,

    stock_quantity INTEGER NOT NULL DEFAULT 0
        CHECK (stock_quantity >= 0),

    is_featured BOOLEAN NOT NULL DEFAULT FALSE,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 4. PRODUCT IMAGES
-- =====================================================

CREATE TABLE IF NOT EXISTS product_images (
    id SERIAL PRIMARY KEY,

    product_id INTEGER NOT NULL
        REFERENCES products(id)
        ON DELETE CASCADE,

    image_url TEXT NOT NULL,

    is_main BOOLEAN NOT NULL DEFAULT FALSE,

    sort_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 5. PRODUCT AUDIT LOGS
-- =====================================================

CREATE TABLE IF NOT EXISTS product_audit_logs (
    id BIGSERIAL PRIMARY KEY,

    product_id INTEGER,
    user_id INTEGER
        REFERENCES users(id)
        ON DELETE SET NULL,

    action VARCHAR(30) NOT NULL
        CHECK (
            action IN (
                'CREATE',
                'UPDATE',
                'DELETE',
                'RESTORE'
            )
        ),

    product_name VARCHAR(200),

    details JSONB,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 6. STORE SETTINGS
-- =====================================================

CREATE TABLE IF NOT EXISTS store_settings (
    id SERIAL PRIMARY KEY,

    store_name VARCHAR(200) NOT NULL
        DEFAULT 'آدم هوم',

    logo_url TEXT,

    description TEXT,

    phone VARCHAR(30),

    whatsapp VARCHAR(30),

    address TEXT,

    currency VARCHAR(10) NOT NULL DEFAULT 'SAR',

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =====================================================
-- 7. INDEXES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_products_category
    ON products(category_id);

CREATE INDEX IF NOT EXISTS idx_products_active
    ON products(is_active);

CREATE INDEX IF NOT EXISTS idx_products_featured
    ON products(is_featured)
    WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_products_name
    ON products(name);

CREATE INDEX IF NOT EXISTS idx_images_product
    ON product_images(product_id);

CREATE INDEX IF NOT EXISTS idx_logs_product
    ON product_audit_logs(product_id);

CREATE INDEX IF NOT EXISTS idx_logs_user
    ON product_audit_logs(user_id);

-- =====================================================
-- 8. INITIAL CATEGORIES
-- =====================================================

INSERT INTO categories (name, description, sort_order)
SELECT v.name, v.description, v.sort_order
FROM (
    VALUES
    ('أدوات منزلية', 'مستلزمات وأدوات المنزل', 1),
    ('قرطاسية', 'أدوات مكتبية ومدرسية', 2),
    ('أدوات المطبخ', 'أدوات ومستلزمات المطبخ', 3),
    ('منظفات', 'أدوات ومواد التنظيف', 4),
    ('ألعاب', 'ألعاب الأطفال والتسلية', 5),
    ('هدايا وتغليف', 'هدايا ومواد التغليف', 6),
    ('عناية شخصية', 'مستلزمات العناية الشخصية', 7),
    ('متنوع', 'منتجات متنوعة', 8)
) AS v(name, description, sort_order)
WHERE NOT EXISTS (
    SELECT 1
    FROM categories c
    WHERE c.name = v.name
);

-- =====================================================
-- 9. INITIAL STORE SETTINGS
-- =====================================================

INSERT INTO store_settings (store_name, currency)
SELECT 'آدم هوم', 'SAR'
WHERE NOT EXISTS (
    SELECT 1 FROM store_settings
);

-- =====================================================
-- END
-- =====================================================