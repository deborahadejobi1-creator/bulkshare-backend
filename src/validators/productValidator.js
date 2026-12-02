
const validateProduct = (req, res, next) => {
  const { name, description, price, availableQuantity } = req.body;

  // CHECK REQUIRED FIELDS
  if (
    !name ||
    !description ||
    price === undefined ||
    availableQuantity === undefined
  ) {
    return res.status(400).json({
      success: false,
      message: "Name, description, price and available quantity are required",
    });
  }

  // CHECK PRODUCT NAME
  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: "Product name must be a valid string",
    });
  }

  // CHECK DESCRIPTION
  if (typeof description !== "string" || !description.trim()) {
    return res.status(400).json({
      success: false,
      message: "Product description must be a valid string",
    });
  }

  // CHECK PRICE
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price <= 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Price must be a number greater than zero",
    });
  }

  // CHECK AVAILABLE QUANTITY
  if (
    !Number.isInteger(availableQuantity) ||
    availableQuantity < 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Available quantity must be a non-negative whole number",
    });
  }

  next();
};

module.exports = validateProduct;
