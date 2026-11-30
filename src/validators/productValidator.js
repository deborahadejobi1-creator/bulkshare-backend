
const validateProduct = (req, res, next) => {
  const { name, description, price, availableQuantity } = req.body;

  // Check required fields
  if (!name || !description || price === undefined || availableQuantity === undefined) {
    return res.status(400).json({
      message: "Name, description, price and available quantity are required",
    });
  }

  // Check that price is a valid positive number
  if (typeof price !== "number" || price <= 0) {
    return res.status(400).json({
      message: "Price must be a number greater than zero",
    });
  }

  // Check that available quantity is a valid non-negative number
  if (
    typeof availableQuantity !== "number" ||
    availableQuantity < 0
  ) {
    return res.status(400).json({
      message: "Available quantity must be a non-negative number",
    });
  }

  // Continue to the controller if all checks pass
  next();
};

// EXPORT THE VALIDATOR
module.exports = validateProduct;
