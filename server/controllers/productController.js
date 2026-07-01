import { Product, Admin, FeedBack } from '../models/Schema.js';
import fs from 'fs';
import path from 'path';
// ================== Fetch Products ==================
export const fetchProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: 'Error occurred' });
  }
};

/**
 * @desc    Fetch all user feedback entries
 * @route   GET /api/feedback
 * @access  Private/Admin
 */
export const fetchFeedbacks = async (req, res) => {
  try {
    const feedbacks = await FeedBack.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: feedbacks.length,
      data: feedbacks
    });
  } catch (error) {
    console.error(`Error fetching feedback: ${error.message}`);

    return res.status(500).json({
      success: false,
      message: 'Server error occurred while retrieving feedback.'
    });
  }
};

// ================== Fetch Product Details ==================
export const fetchProductDetails = async (req, res) => {
  const id = req.params.id;
  try {
    const product = await Product.findById(id);
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: 'Error occurred' });
  }
};

// ================== Fetch Categories ==================
export const fetchCategories = async (req, res) => {
  try {
    let admin = await Admin.findOne();
    if (!admin) {
      admin = new Admin({ banner: '', categories: [] });
      await admin.save();
    }
    res.json(admin.categories);
  } catch (err) {
    console.error('fetchCategories Error:', err);
    res.status(500).json({ message: 'Error occurred', error: err.message });
  }
};

// ================== Add Product (Protected) ==================
export const addNewProduct = async (req, res) => {
  const {
    productName,
    productDescription,
    productMainImg,
    productCarousel,
    productSizes,
    productUnits,
    productGender,
    productCategory,
    productNewCategory,
    productPrice,
    productDiscount
  } = req.body;

  try {
    // 1. Authorization Guard: Only verified admin users pass
    if (!req.user || req.user.usertype !== "admin") {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    // 2. Extract Admin ID directly from secure session token profile
    // Depending on your auth token payload, it could be ._id or .id
    const adminId = req.user._id || req.user.id;

    // 3. Resolve category name logic cleanly
    let finalCategory = productCategory;
    if (productCategory === 'new category') {
      const adminDoc = await Admin.findOne();
      if (adminDoc) {
        adminDoc.categories.push(productNewCategory);
        await adminDoc.save();
      }
      finalCategory = productNewCategory;
    }

    // 4. Instantiation block: Save with resolved active admin ID
    const newProduct = new Product({
      userId: adminId, // <-- Securely tied to the creating Admin's ID
      title: productName,
      description: productDescription,
      mainImg: productMainImg,
      stocks: productUnits,
      carousel: productCarousel,
      category: finalCategory,
      sizes: productSizes,
      gender: productGender,
      price: productPrice,
      discount: productDiscount
    });

    await newProduct.save();
    return res.json({ message: 'Product added successfully by Admin!!' });

  } catch (err) {
    console.error("Error creating product:", err);
    return res.status(500).json({ message: 'Error occurred while saving product' });
  }
};

export const updateProduct = async (req, res) => {
  const id = req.params.id;
  const {
    productName,
    productDescription,
    productMainImg,
    productSizes,
    productGender,
    productCategory,
    productNewCategory,
    productPrice,
    productDiscount
  } = req.body;

  try {
    if (req.user.usertype !== "admin") {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (productCategory !== undefined) {
      if (productCategory === 'new category') {
        const admin = await Admin.findOne();
        admin.categories.push(productNewCategory);
        await admin.save();
        product.category = productNewCategory;
      } else {
        product.category = productCategory;
      }
    }

    if (productName !== undefined) product.title = productName;
    if (productDescription !== undefined) product.description = productDescription;
    if (productSizes !== undefined) product.sizes = JSON.parse(productSizes); // frontend sends it JSON.stringify'd
    if (productGender !== undefined) product.gender = productGender;
    if (productPrice !== undefined) product.price = Number(productPrice);
    if (productDiscount !== undefined) product.discount = Number(productDiscount);

    // image: either a new file upload, or a URL string
    if (req.file) {
      // upload req.file.buffer to your storage (S3/cloudinary/etc) and set the resulting URL
      // product.mainImg = uploadedUrl;
    } else if (productMainImg !== undefined) {
      product.mainImg = productMainImg;
    }

    await product.save();

    res.json({ product }); // frontend reads response.data.product
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error occurred' });
  }
};



export const buyProduct = async (req, res) => {
  try {
    const { userId, title, description,
      mainImg, size, quantity, price,
      discount, paymentMethod, orderDate,
      name, email, mobile, address, pincode } = req.body;

    // TODO: Save order to database
    // Example: await Order.create({ ... })

    res.status(200).json({ message: 'Order placed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Order failed', error: err.message });
  }
};

// ================== Give Feedback (Protected) ==================
export const giveFeedback = async (req, res) => {
  try {
    // 1. Log incoming items to easily debug in your backend terminal
    console.log("Incoming Body:", req.body);
    console.log("Authenticated User Context:", req.user);

    const { rating, comment, productId, images, username } = req.body;

    // 2. Safe check for user context from the protect middleware
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication context missing. Ensure 'protect' middleware executes successfully."
      });
    }

    const userId = req.user._id || req.user.id;

    // 3. Fallback and validate critical fields before database injection
    if (!productId || !comment) {
      return res.status(400).json({
        success: false,
        message: "Missing required parameters: productId and comment text are mandatory."
      });
    }

    // 4. Create document matching your Schema.js exactly
    const feedback = await FeedBack.create({
      msg: String(rating || 5),            // Maps to your schema's 'msg' field
      description: comment,                // Maps to your schema's 'description' field
      productImages: images || [],         // Maps to your schema's 'productImages' Array
      rating: Number(rating || 5),         // Maps to your schema's 'rating' Number
      userId: String(userId),
      username: username || 'Anonymous', // Optional: fallback username
      productId: String(productId),
      date: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      })
    });

    return res.status(201).json({
      success: true,
      message: 'Feedback submitted successfully',
      feedback
    });

  } catch (err) {
    console.error("Mongoose Crash Stack Trace:", err);
    return res.status(500).json({
      success: false,
      message: 'Database insertion pipeline failure.',
      error: err.message
    });
  }
};

// Fetch feedbacks for a specific product
export const fetchByIdFeedbacks = async (req, res) => {
  try {
    const { productId } = req.params;

    // Optional: Extract pagination parameters from query string, with defaults
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    if (!productId) {
      return res.status(400).json({ message: 'Product ID is required' });
    }

    // Optional: Add a check here if productId must be a valid MongoDB ObjectId
    // if (!mongoose.Types.ObjectId.isValid(productId)) {
    //   return res.status(400).json({ message: 'Invalid Product ID format' });
    // }

    // Fetch, sort by newest, and paginate
    const feedbacks = await FeedBack.find({ productId })
      .sort({ createdAt: -1 }) // Assumes you have timestamps enabled in your schema
      .skip(skip)
      .limit(limit);



    // Optional: Get total count for frontend pagination controls
    const totalFeedbacks = await FeedBack.countDocuments({ productId });

    res.status(200).json({
      feedbacks,
      currentPage: page,
      totalPages: Math.ceil(totalFeedbacks / limit),
      totalFeedbacks
    });

  } catch (err) {
    console.error('Error fetching feedbacks:', err);
    res.status(500).json({ message: 'An internal server error occurred', error: err.message });
  }
};

export const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    // 1. Authorization Guard: Only verified admins can delete products
    if (!req.user || req.user.usertype !== "admin") {
      return res.status(403).json({ message: "Access denied: Admins only" });
    }

    // 2. Fetch the target product document
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Helper function to extract a local filename from a URL string and delete it safely
    const deleteLocalFile = (imageUrl) => {
      if (!imageUrl) return;

      // If the image path is stored as a full URL (e.g., http://localhost:6001/uploads/filename.jpg)
      // extract just the "uploads/filename.jpg" portion
      let relativePath = imageUrl;
      if (imageUrl.includes('/uploads/')) {
        relativePath = 'uploads/' + imageUrl.split('/uploads/')[1];
      }

      const absolutePath = path.join(process.cwd(), relativePath);

      // Check if the physical file actually exists before attempting to unlink it
      if (fs.existsSync(absolutePath)) {
        fs.unlink(absolutePath, (err) => {
          if (err) console.error(`Failed to delete local asset at ${absolutePath}:`, err);
        });
      }
    };

    // 3. Delete the primary main image asset from local disk
    deleteLocalFile(product.mainImg);

    // 4. Delete all auxiliary images inside the carousel array from local disk
    if (product.carousel && Array.isArray(product.carousel)) {
      product.carousel.forEach((carouselImgUrl) => {
        deleteLocalFile(carouselImgUrl);
      });
    }

    // 5. Safely drop the document record from your database
    await Product.findByIdAndDelete(id);

    return res.json({ message: "Product and its associated local image assets deleted successfully!" });

  } catch (err) {
    console.error("Error encountered inside deleteProduct controller:", err);
    return res.status(500).json({ message: "An error occurred while deleting the product" });
  }
};
