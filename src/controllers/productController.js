
const productService = require("../services/productService");
const Group = require("../models/Group");
const {
  createNotification,
} = require("../services/notificationService");

// HANDLE PRODUCT ERRORS
const handleProductError = (res, error) => {
  const message = error.message;

  if (message.includes("not found")) {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  if (
    message.includes("Invalid") ||
    message.includes("required") ||
    message.includes("must") ||
    message.includes("cannot") ||
    message.includes("No valid fields")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "An unexpected error occurred while processing the product",
  });
};

// CREATE A NEW PRODUCT
const createProduct = async (req, res) => {
  try {
    const product = await productService.createProduct(req.body);

    return res.status(201).json({
      success: true,
      message: "Product created successfully",
      product,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// GET ALL PRODUCTS
const getAllProducts = async (req, res) => {
  try {
    const products = await productService.getAllProducts();

    return res.status(200).json({
      success: true,
      message: "Products retrieved successfully",
      count: products.length,
      products,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// GET ONE PRODUCT BY ID
const getProductById = async (req, res) => {
  try {
    const product = await productService.getProductById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Product retrieved successfully",
      product,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// UPDATE A PRODUCT
const updateProduct = async (req, res) => {
  let existingProduct;

  try {
    existingProduct = await productService.getProductById(req.params.id);

    const oldPrice = existingProduct.price;

    const updatedProduct = await productService.updateProduct(
      req.params.id,
      req.body
    );

    let notificationsSent = 0;

    // SEND NOTIFICATIONS IF THE PRICE CHANGED
    if (
      req.body.price !== undefined &&
      Number(req.body.price) !== oldPrice
    ) {
      try {
        const groups = await Group.find({
          product: existingProduct._id,
          status: "open",
        });

        const recipientIds = new Set();

        groups.forEach((group) => {
          recipientIds.add(group.createdBy.toString());

          group.members.forEach((memberId) => {
            recipientIds.add(memberId.toString());
          });
        });

        const notificationResults = await Promise.allSettled(
          Array.from(recipientIds).map((recipient) =>
            createNotification({
              recipient,
              type: "price_change",
              message: `${existingProduct.name} price has changed from ${oldPrice} to ${updatedProduct.price}.`,
            })
          )
        );

        notificationsSent = notificationResults.filter(
          (result) => result.status === "fulfilled"
        ).length;
      } catch (notificationError) {
        // Notification failure should not undo a successful product update.
        console.error(
          "Product updated, but price-change notifications could not be processed:",
          notificationError.message
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: "Product updated successfully",
      product: updatedProduct,
      ...(req.body.price !== undefined &&
      Number(req.body.price) !== oldPrice
        ? { notificationsSent }
        : {}),
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// DELETE A PRODUCT
const deleteProduct = async (req, res) => {
  try {
    const product = await productService.deleteProduct(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Product deleted successfully",
      product,
    });
  } catch (error) {
    return handleProductError(res, error);
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
