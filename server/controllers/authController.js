import { User } from "../models/Schema.js";
import bcrypt from "bcrypt";

export const registerUser = async (req, res) => {
  try {
    // 1. Destructure the EXACT variable names sent by the modern Register.jsx component
    const { username, email, password, usertype } = req.body;

    // 2. Simple Defensive Validation Check
    if (!username || !email || !password || !usertype) {
      return res.status(400).json({ message: "All form fields are strictly required." });
    }

    // 3. Check if user already exists in MongoDB
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "An account with this email already exists." });
    }

    // 4. Hash the password securely using bcrypt
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 5. Save the new document into the collection matrix
    const newUser = await User.create({
      username,
      email,
      password: hashedPassword,
      usertype // Will now save cleanly as "admin" or "customer"
    });

    return res.status(201).json({
      message: "User registered successfully!",
      id: newUser._id,
      username: newUser.username
    });

  } catch (error) {
    console.error("[Registration Controller Crash]:", error.message);
    return res.status(500).json({ message: "Internal Server Error. Registration failed." });
  }
};