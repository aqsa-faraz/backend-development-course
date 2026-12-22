const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Category = sequelize.define(
  'Category',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: {
        msg: 'Category name already exists'
      },
      validate: {
        notNull: { msg: 'Category name is required' },
        notEmpty: { msg: 'Category name cannot be empty' }
      }
    }
  },
  {
    tableName: 'categories',
    timestamps: true
  }
);

module.exports = Category;
