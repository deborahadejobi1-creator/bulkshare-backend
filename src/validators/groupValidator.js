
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

  // Check target quantity
  if (
    typeof targetQuantity !== "number" ||
    !Number.isFinite(targetQuantity) ||
    targetQuantity <= 0
  ) {
    return res.status(400).json({
      message: "Target quantity must be a positive number",
    });
  }

  next();
};

module.exports = validateGroup;
