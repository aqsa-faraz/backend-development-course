# Inventory Management System API

A RESTful backend application for managing shop products and categories built with **Node.js**, **Express.js**, **PostgreSQL**, and **Sequelize ORM**.

---

## Features

- **Category Management:** Create and view product categories.
- **Product Management (CRUD):** Add, view all, view single, update, and delete products.
- **One-to-Many Relationship:** Each category can contain multiple products, and every product belongs to a category (`categoryId` foreign key).
- **Relational Responses:** Product endpoints return product details along with their associated category object.
- **Input Validation:** Enforces required fields and prevents negative values for `price` and `quantity`.
- **Persistent Storage:** Data is stored in PostgreSQL and persists across server restarts.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL (`inventory_db`)
- **ORM:** Sequelize (`sequelize`, `pg`, `pg-hstore`)
- **Environment Management:** `dotenv`
- **API Testing & DB Management:** Postman, pgAdmin

---

## Setup & Installation

### 1. Create the PostgreSQL Database
1. Open **pgAdmin**.
2. Right-click **Databases** → **Create** → **Database...**
3. Enter `inventory_db` as the database name and click **Save**.

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory based on `.env.example`:

```env
PORT=5000
DB_NAME=inventory_db
DB_USER=postgres
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
```

### 4. Run the Server
```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000` and automatically synchronize the `categories` and `products` tables in PostgreSQL.

---

## API Endpoints

### Categories

| Method | Endpoint | Description | Request Body (JSON) |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/categories` | Add a new category | `{"name": "Electronics"}` |
| `GET` | `/api/categories` | View all categories and their products | *None* |

### Products

| Method | Endpoint | Description | Request Body (JSON) |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/products` | Add a new product | `{"name": "Wireless Mouse", "price": 2500, "quantity": 15, "categoryId": 1}` |
| `GET` | `/api/products` | View all products with category details | *None* |
| `GET` | `/api/products/:id` | View a single product by ID | *None* |
| `PUT` | `/api/products/:id` | Update a product's details | `{"price": 2200, "quantity": 12}` |
| `DELETE` | `/api/products/:id` | Delete a product by ID | *None* |

---

## Sample API Responses

### `GET /api/products` (`200 OK`)
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": 1,
      "name": "Wireless Mouse",
      "price": "2500.00",
      "quantity": 15,
      "categoryId": 1,
      "createdAt": "2026-12-22T17:30:00.000Z",
      "updatedAt": "2026-12-22T17:30:00.000Z",
      "category": {
        "id": 1,
        "name": "Electronics"
      }
    }
  ]
}
```

### Validation Error (`400 Bad Request`)
```json
{
  "success": false,
  "message": "Price and quantity cannot be negative"
}
```

---

## Verification Checklist

1. Test all endpoints in **Postman** (create category, add product, test negative price/quantity validation, view, update, and delete).
2. Inspect the `categories` and `products` tables in **pgAdmin** to confirm stored records and foreign key relationships.
3. Restart the Node.js server (`Ctrl + C`, then `npm start`) and send a `GET /api/products` request to verify data persistence.
