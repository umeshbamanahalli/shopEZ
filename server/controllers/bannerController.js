// controllers/bannerController.js (or inside your routes/index.js)
import mongoose from 'mongoose';

// 1. Define a robust schema if you haven't already
const bannerSchema = new mongoose.Schema({
  image: { type: String, required: true },
  title: { type: String },
  link: { type: String }
});

// Use existing model or compile a clean one
const Banner = mongoose.models.Banner || mongoose.model('Banner', bannerSchema);

export const getBanners = async (req, res) => {
  try {
    // 2. Fetch banners from MongoDB
    const banners = await Banner.find({});
    
    // SAFE ENFORCEMENT: If no banners exist, return an empty array [] with a 200 OK 
    // instead of letting the application crash with a 500!
    return res.status(200).json(banners || []);
    
  } catch (error) {
    // This logs the exact error to your backend terminal so you can fix it
    console.error("❌ CRITICAL ERROR inside GET /api/banners:", error.message);
    
    return res.status(500).json({ 
      message: "Internal Server Error while retrieving banner images.",
      error: error.message 
    });
  }
};