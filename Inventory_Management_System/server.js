const express = require('express');
require('dotenv').config();

const { sequelize } = require('./models');
const categoryRoutes = require('./routes/categoryRoutes');
const productRoutes = require('./routes/productRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Middleware
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Inventory Management API is running' });
});

app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect to PostgreSQL and sync models (without dropping existing data)
sequelize
  .authenticate()
  .then(() => {
    console.log('Connected to PostgreSQL database (inventory_db).');
    return sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('Sequelize models synchronized.');
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Unable to connect to the database:', err);
  });
