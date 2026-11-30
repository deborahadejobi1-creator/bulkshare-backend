
const sellerService = require("../services/sellerService");

// CREATE A SELLER
const createSeller = async (req, res) => {
  try {
    const seller = await sellerService.createSeller(req.body);

    res.status(201).json({
      success: true,
      message: "Seller created successfully",
      seller,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL SELLERS
const getAllSellers = async (req, res) => {
  try {
    const sellers = await sellerService.getAllSellers();

    res.status(200).json({
      success: true,
      count: sellers.length,
      sellers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to retrieve sellers",
    });
  }
};

// GET ONE SELLER
const getSellerById = async (req, res) => {
  try {
    const seller = await sellerService.getSellerById(req.params.id);

    res.status(200).json({
      success: true,
      seller,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE A SELLER
const updateSeller = async (req, res) => {
  try {
    const seller = await sellerService.updateSeller(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Seller updated successfully",
      seller,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createSeller,
  getAllSellers,
  getSellerById,
  updateSeller,
};
