const sequelize = require('../config/db');
const Category = require('./Category');
const Product = require('./Product');

// One Category has many Products
Category.hasMany(Product, {
  foreignKey: 'categoryId',
  as: 'products',
  onDelete: 'RESTRICT'
});

// Each Product belongs to one Category
Product.belongsTo(Category, {
  foreignKey: 'categoryId',
  as: 'category'
});

module.exports = {
  sequelize,
  Category,
  Product
};
