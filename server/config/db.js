import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // 127.0.0.1 bypasses local DNS lookup bugs; configuration options object removed for Mongoose 9+
    await mongoose.connect('mongodb://127.0.0.1:27017/shop');
    
    console.log('🍃 MongoDB connected securely');
  } catch (err) {
    console.error(`❌ Error in DB connection: ${err.message}`);
    process.exit(1); // Destroys the process pipeline safely on catastrophic database failure
  }
};

export default connectDB;