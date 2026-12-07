const mongoose = require("mongoose");

// VALIDATE GROUP CREATION DATA
const validateGroup = (req, res, next) => {
  const { product, targetQuantity } = req.body;

  // Check required fields
  if (!product || targetQuantity === undefined) {
    return res.status(400).json({
      message: "Product and target quantity are required",
    });
  }

  // Check product ID
  if (!mongoose.Types.ObjectId.isValid(product)) {
    return res.status(400).json({
      message: "Invalid product ID",
    });
  }

  // Check that target quantity is a positive whole number
  if (
    typeof targetQuantity !== "number" ||
    !Number.isFinite(targetQuantity) ||
    !Number.isInteger(targetQuantity) ||
    targetQuantity <= 0
  ) {
    return res.status(400).json({
      message: "Target quantity must be a positive whole number",
    });
  }

  next();
};

module.exports = validateGroup;