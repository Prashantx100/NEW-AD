CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    phone_number VARCHAR(10),
    role_id INT NOT NULL REFERENCES role(role_id),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE city (
    city_id SERIAL PRIMARY KEY,
    city_name VARCHAR(100) UNIQUE NOT NULL
);
CREATE TABLE location (
    location_id SERIAL PRIMARY KEY,
    location_name VARCHAR(100) NOT NULL,
    city_id INT REFERENCES city(city_id),
    pricing_premium NUMERIC(5,2) DEFAULT 0.00
);
CREATE TABLE crossroad_details (
    crossroad_id SERIAL PRIMARY KEY,
    crossroad_name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    location_id INT REFERENCES location(location_id)
);
CREATE TABLE size (
    size_id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL
);
CREATE TABLE hoarding (
    hoarding_id SERIAL PRIMARY KEY,
    size_id INT REFERENCES size(size_id),
    crossroad_id INT REFERENCES crossroad_details(crossroad_id),
    side VARCHAR(50) NOT NULL,
    rate NUMERIC(10,2) NOT NULL,
    is_available BOOLEAN DEFAULT TRUE,
    image_url TEXT
);
CREATE TABLE booking (
    booking_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_amount NUMERIC(12,2) NOT NULL,
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE track_status (
    tracking_id SERIAL PRIMARY KEY,
    booking_id INT REFERENCES booking(booking_id),
    hoarding_id INT REFERENCES hoarding(hoarding_id),
    status VARCHAR(50) CHECK (status IN ('Pending','Completed','Expired'))
);
CREATE TABLE ad_content_image (
    image_id SERIAL PRIMARY KEY,
    booking_id INT REFERENCES booking(booking_id),
    image_url TEXT NOT NULL,
    upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    version_number INT CHECK (version_number BETWEEN 1 AND 3),
    admin_approval_status VARCHAR(50)
        CHECK (admin_approval_status IN ('Pending','Approved','Rejected')),
    admin_id_reviewer INT REFERENCES users(user_id),
    rejection_reason TEXT
);
CREATE TABLE payment (
    payment_id SERIAL PRIMARY KEY,
    booking_id INT REFERENCES booking(booking_id),
    transaction_id VARCHAR(100) UNIQUE,
    amount_paid NUMERIC(12,2) NOT NULL,
    payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(50) NOT NULL,
    transaction_status VARCHAR(50) NOT NULL
);
CREATE TABLE review (
    review_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id),
    booking_id INT REFERENCES booking(booking_id),
    rating INT CHECK (rating BETWEEN 1 AND 5),
    comment TEXT NOT NULL,
    review_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


