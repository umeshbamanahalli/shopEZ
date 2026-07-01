import express from 'express';
import multer from 'multer';
import {
  fetchProducts,
  fetchProductDetails,
  addNewProduct,
  updateProduct,
  fetchCategories,
  giveFeedback,
  buyProduct, 
  fetchByIdFeedbacks,
  fetchFeedbacks,
  deleteProduct 
} from '../controllers/productController.js';

import { protect } from '../middleware/authMiddleware.js'; 

const upload = multer({ storage: multer.memoryStorage() }); // or diskStorage, adjust to your setup

const router = express.Router();

// Public routes
router.get('/fetch-products', fetchProducts);
router.get('/fetch-product-details/:id', fetchProductDetails);
router.get('/fetch-categories', fetchCategories);

// Feedback routes
router.get('/:productId/feedbacks', fetchByIdFeedbacks);
router.get('/fetch-feedbacks', fetchFeedbacks);

// Protected routes (require login)
// ⚠️ FIX: Added productFieldsMiddleware here so adding a brand new product can parse files too!
router.post('/add-new-product', protect, addNewProduct);

// Update route
// Example backend route structure
router.put('/update-product/:id', protect, upload.single('productMainImgFile'), updateProduct);

router.post('/give-feedback', protect, giveFeedback);

// delete product 
router.delete('/delete-product/:id',protect,deleteProduct);

export default router;