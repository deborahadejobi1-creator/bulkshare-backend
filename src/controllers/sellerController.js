
const sellerService = require("../services/sellerService");

// HANDLE SELLER ERRORS
const handleSellerError = (error, res, action) => {
  const message = error.message;

  if (message === "Seller not found") {
    return res.status(404).json({
      success: false,
      message,
    });
  }

  if (
    message.startsWith("Invalid") ||
    message.includes("required") ||
    message.includes("valid email") ||
    message.includes("already exists") ||
    message.includes("must be provided") ||
    message.includes("were not found") ||
    message.includes("No valid fields")
  ) {
    return res.status(400).json({
      success: false,
      message,
    });
  }

  return res.status(500).json({
    success: false,
    message: `Unable to ${action}`,
  });
};

// CREATE A SELLER
const createSeller = async (req, res) => {
  try {
    const seller = await sellerService.createSeller(req.body);

    return res.status(201).json({
      success: true,
      message: "Seller created successfully",
      seller,
    });
  } catch (error) {
    return handleSellerError(error, res, "create seller");
  }
};

// GET ALL SELLERS
const getAllSellers = async (req, res) => {
  try {
    const sellers = await sellerService.getAllSellers();

    return res.status(200).json({
      success: true,
      count: sellers.length,
      sellers,
    });
  } catch (error) {
    return handleSellerError(error, res, "retrieve sellers");
  }
};

// GET ONE SELLER
const getSellerById = async (req, res) => {
  try {
    const seller = await sellerService.getSellerById(req.params.id);

    return res.status(200).json({
      success: true,
      seller,
    });
  } catch (error) {
    return handleSellerError(error, res, "retrieve seller");
  }
};

// UPDATE A SELLER
const updateSeller = async (req, res) => {
  try {
    const seller = await sellerService.updateSeller(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Seller updated successfully",
      seller,
    });
  } catch (error) {
    return handleSellerError(error, res, "update seller");
  }
};

// EXPORT CONTROLLER FUNCTIONS
module.exports = {
  createSeller,
  getAllSellers,
  getSellerById,
  updateSeller,
};
