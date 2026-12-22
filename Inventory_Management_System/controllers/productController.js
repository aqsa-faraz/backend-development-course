const { Product, Category } = require('../models');

// @desc    Add a new product
// @route   POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const { name, price, quantity, categoryId } = req.body;

    // Validate required fields
    if (!name || !name.trim() || price === undefined || quantity === undefined || !categoryId) {
      return res.status(400).json({
        success: false,
        message: 'All fields (name, price, quantity, categoryId) are required'
      });
    }

    // Validate non-negative price and quantity
    if (Number(price) < 0 || Number(quantity) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price and quantity cannot be negative'
      });
    }

    // Ensure category exists
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(404).json({
        success: false,
        message: `Category with ID ${categoryId} not found`
      });
    }

    const product = await Product.create({
      name: name.trim(),
      price,
      quantity,
      categoryId
    });

    // Fetch created product along with its associated category
    const createdProduct = await Product.findByPk(product.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: createdProduct
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all products with associated category
// @route   GET /api/products
exports.getAllProducts = async (req, res, next) => {
  try {
    const products = await Product.findAll({
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }
      ],
      order: [['id', 'ASC']]
    });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID with associated category
// @route   GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name']
        }
      ]
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    const { name, price, quantity, categoryId } = req.body;

    const product = await Product.findByPk(req.params.id);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    if (price !== undefined && Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price cannot be negative'
      });
    }

    if (quantity !== undefined && Number(quantity) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity cannot be negative'
      });
    }

    if (categoryId !== undefined) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(404).json({
          success: false,
          message: `Category with ID ${categoryId} not found`
        });
      }
    }

    await product.update({
      name: name !== undefined ? name.trim() : product.name,
      price: price !== undefined ? price : product.price,
      quantity: quantity !== undefined ? quantity : product.quantity,
      categoryId: categoryId !== undefined ? categoryId : product.categoryId
    });

    const updatedProduct = await Product.findByPk(product.id, {
      include: [{ model: Category, as: 'category', attributes: ['id', 'name'] }]
    });

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    await product.destroy();

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
