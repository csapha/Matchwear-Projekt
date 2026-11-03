CREATE DATABASE IF NOT EXISTS matchwear CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci;
USE matchwear;

CREATE TABLE user_roles (
    id TINYINT NOT NULL AUTO_INCREMENT,
    role_name VARCHAR(50) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE users (
    id INT NOT NULL AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    first_name VARCHAR(50),
    last_name VARCHAR(50),
    email VARCHAR(100) NOT NULL,
    password_hash CHAR(60) NOT NULL,
    phone VARCHAR(20),
    language CHAR(2) NOT NULL DEFAULT 'en',
    role_id TINYINT NOT NULL,
    is_banned BOOLEAN NOT NULL DEFAULT FALSE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE (username),
    UNIQUE (email),
    FOREIGN KEY (role_id) REFERENCES user_roles(id)
);

CREATE TABLE addresses (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    zip_code CHAR(4) NOT NULL,
    city VARCHAR(100) NOT NULL,
    street VARCHAR(150) NOT NULL,
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE order_status (
    id TINYINT NOT NULL AUTO_INCREMENT,
    status_name VARCHAR(50) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE leagues (
    id TINYINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    country VARCHAR(50) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE teams (
    id SMALLINT NOT NULL AUTO_INCREMENT,
    league_id TINYINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    logo_path VARCHAR(255),
    PRIMARY KEY (id),
    FOREIGN KEY (league_id) REFERENCES leagues(id)
);

CREATE TABLE categories (
    id TINYINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(50) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE sizes (
    id TINYINT NOT NULL AUTO_INCREMENT,
    size_name VARCHAR(5) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE products (
    id INT NOT NULL AUTO_INCREMENT,
    team_id SMALLINT NOT NULL,
    category_id TINYINT NOT NULL,
    season VARCHAR(9) NOT NULL,
    price INT NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (team_id) REFERENCES teams(id),
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE product_images (
    id INT NOT NULL AUTO_INCREMENT,
    product_id INT NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    sort_order TINYINT NOT NULL,
    PRIMARY KEY (id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE models_3d (
    id INT NOT NULL AUTO_INCREMENT,
    product_id INT NOT NULL,
    model_path VARCHAR(255) NOT NULL,
    uploaded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE (product_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE product_stock (
    id INT NOT NULL AUTO_INCREMENT,
    product_id INT NOT NULL,
    size_id TINYINT NOT NULL,
    quantity SMALLINT NOT NULL,
    PRIMARY KEY (id),
    UNIQUE (product_id, size_id),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (size_id) REFERENCES sizes(id) ON DELETE CASCADE
);

CREATE TABLE product_translations (
    id INT NOT NULL AUTO_INCREMENT,
    product_id INT NOT NULL,
    lang CHAR(2) NOT NULL DEFAULT 'en',
    name VARCHAR(150) NOT NULL,
    description TEXT,
    PRIMARY KEY (id),
    UNIQUE (product_id, lang),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE banned_words (
    id INT NOT NULL AUTO_INCREMENT,
    word VARCHAR(50) NOT NULL,
    lang CHAR(2) NOT NULL DEFAULT 'en',
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE (word)
);

CREATE TABLE favorites (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

CREATE TABLE reviews (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    rating TINYINT NOT NULL,
    comment TEXT,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id),
    CHECK (rating BETWEEN 1 AND 5)
);

CREATE TABLE cart_items (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    size_id TINYINT NOT NULL,
    quantity TINYINT NOT NULL,
    print_name VARCHAR(12),
    print_number TINYINT,
    print_color CHAR(7),
    print_font VARCHAR(30),
    added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (size_id) REFERENCES sizes(id) ON DELETE CASCADE
);

CREATE TABLE orders (
    id INT NOT NULL AUTO_INCREMENT,
    user_id INT NOT NULL,
    address_id INT NOT NULL,
    status_id TINYINT NOT NULL,
    order_number VARCHAR(20) NOT NULL,
    total_price INT NOT NULL,
    payment_method VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE (order_number),
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (address_id) REFERENCES addresses(id),
    FOREIGN KEY (status_id) REFERENCES order_status(id)
);

CREATE TABLE order_items (
    id INT NOT NULL AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    size_id TINYINT NOT NULL,
    quantity TINYINT NOT NULL,
    unit_price INT NOT NULL,
    print_name VARCHAR(12),
    print_number TINYINT,
    print_color CHAR(7),
    print_font VARCHAR(30),
    PRIMARY KEY (id),
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (size_id) REFERENCES sizes(id) ON DELETE CASCADE
);

DELIMITER $$
CREATE TRIGGER keszlet_csokkentes
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    UPDATE product_stock
    SET quantity = quantity - NEW.quantity
    WHERE product_id = NEW.product_id AND size_id = NEW.size_id;
END$$
DELIMITER ;

INSERT INTO user_roles (role_name) VALUES ('user'), ('admin');
INSERT INTO order_status (status_name) VALUES ('Feldolgozás alatt'), ('Csomagolva'), ('Szállítás alatt'), ('Kiszállítva'), ('Törölve');
INSERT INTO sizes (size_name) VALUES ('S'), ('M'), ('L'), ('XL'), ('XXL');
INSERT INTO categories (name) VALUES ('Hazai mez'), ('Idegenbeli mez'), ('Harmadik mez'), ('Kapus mez'), ('Retro mez');
INSERT INTO leagues (name, country) VALUES ('Premier League', 'Anglia'), ('La Liga', 'Spanyolország'), ('Serie A', 'Olaszország'), ('Bundesliga', 'Németország'), ('NB I', 'Magyarország');
