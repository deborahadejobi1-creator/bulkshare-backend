
const Product = require("../models/Product");
const Group = require("../models/Group");
const {
  createNotification,
} = require("../services/notificationService");

// CREATE A NEW PRODUCT
const createProduct = async (req, res) => {
  try {
    const product = await Product.create(req.body);

    res.status(201).json({
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create product",
      error: error.message,
    });
  }
};

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();

    res.status(200).json({
      message: "Products retrieved successfully",
      products,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve products",
      error: error.message,
    });
  }
};

// GET ONE PRODUCT BY ID
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product retrieved successfully",
      product,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to retrieve product",
      error: error.message,
    });
  }
};

// UPDATE A PRODUCT
const updateProduct = async (req, res) => {
  try {
    // Find the existing product before updating it
    const existingProduct = await Product.findById(req.params.id);

    if (!existingProduct) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    // Save the old price for comparison
    const oldPrice = existingProduct.price;

    // Update the product
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    // Check whether the price actually changed
    if (
      req.body.price !== undefined &&
      Number(req.body.price) !== oldPrice
    ) {
      // Find open groups purchasing this product
      const groups = await Group.find({
        product: existingProduct._id,
        status: "open",
      });

      // Collect group members and creators without duplicates
      const recipientIds = new Set();

      groups.forEach((group) => {
        recipientIds.add(group.createdBy.toString());

        group.members.forEach((memberId) => {
          recipientIds.add(memberId.toString());
        });
      });

      // Send a price-change notification to each affected user
      const notificationResults = await Promise.allSettled(
        Array.from(recipientIds).map((recipient) =>
          createNotification({
            recipient,
            type: "price_change",
            message: `${existingProduct.name} price has changed from ${oldPrice} to ${updatedProduct.price}.`,
          })
        )
      );

      const notificationsSent = notificationResults.filter(
        (result) => result.status === "fulfilled"
      ).length;

      return res.status(200).json({
        message: "Product updated successfully",
        product: updatedProduct,
        notificationsSent,
      });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update product",
      error: error.message,
    });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
};
