const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// --- 1. SIGN UP ROUTE (/api/auth/signup) ---
router.post('/signup', async (req, res) => {
  try {
    // Extract the data sent from the React frontend
    const { username, email, password } = req.body;

    // Check if a user with this email already exists in MongoDB
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already registered" });
    }

    // Generate a secure hash for the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the new user and save them to the database
    const newUser = new User({
      username,
      email,
      password: hashedPassword
    });
    await newUser.save();

    res.status(201).json({ message: "User created successfully!" });
  } catch (error) {
    res.status(500).json({ error: "Signup failed" });
  }
});

// --- 2. LOG IN ROUTE (/api/auth/login) ---
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Search MongoDB for the user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    // Compare the password typed by the user with the hashed password in MongoDB
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password" });
    }

    // If passwords match, generate a JSON Web Token (JWT)
    // This token uses the JWT_SECRET from your .env file to sign it securely
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });

    // Send the token and user data back to the React frontend
    res.json({ token, userId: user._id, username: user.username });
  } catch (error) {
    res.status(500).json({ error: "Login failed" });
  }
});



// ... (Your existing /signup and /login routes are here) ...

// --- 3. FORGOT PASSWORD ROUTE (/api/auth/forgot-password) ---
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "No user found with this email address." });
    }

    // Generate the cryptographic token and set expiration
    const resetToken = crypto.randomBytes(20).toString('hex');
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 15 * 60 * 1000;

    // Save the token to the database BEFORE attempting to send the email
    await user.save();

    // Construct the reset URL
    const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

    // Create a professional HTML email template
    const htmlMessage = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
        <h2 style="color: #4361ee;">FireShare Password Reset</h2>
        <p>You requested a password reset for your account.</p>
        <p>Please click the button below to establish a new secure password. This link is only valid for exactly 15 minutes.</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background-color: #4361ee; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold;">Reset My Password</a>
        </div>
        <p style="color: #718096; font-size: 0.85rem;">If you did not request this, please ignore this email and your password will remain completely secure.</p>
      </div>
    `;

    try {
      // Execute the SMTP network request
      await sendEmail({
        email: user.email,
        subject: 'FireShare - Password Reset Request',
        message: `Click this link to reset your password: ${resetUrl}`, // Fallback for basic email clients
        htmlMessage: htmlMessage
      });

      res.status(200).json({ message: "Password reset link has been dispatched to your email." });

    } catch (emailError) {
      // CRITICAL FALLBACK: If the SMTP server fails (bad password, network error), 
      // we MUST wipe the token from the database so it isn't left active.
      console.error("SMTP Error:", emailError);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      return res.status(500).json({ error: "Failed to send the email. Please contact support or try again later." });
    }

  } catch (error) {
    res.status(500).json({ error: "Failed to process password reset request." });
  }
});

// --- 4. EXECUTE PASSWORD RESET ROUTE (/api/auth/reset-password/:token) ---
router.post('/reset-password/:token', async (req, res) => {
  try {
    // 1. Extract the token from the URL parameters
    const resetToken = req.params.token;
    const { newPassword } = req.body;

    // 2. Query the database for a user that has this EXACT token AND where the expiration time is greater than the current time
    const user = await User.findOne({
      resetPasswordToken: resetToken,
      resetPasswordExpire: { $gt: Date.now() } // $gt means "Greater Than"
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired password reset token." });
    }

    // 3. Hash the new password using bcrypt
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);

    // 4. Delete the temporary token and timestamp from the database so it cannot be used again
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(200).json({ message: "Password has been successfully updated." });
  } catch (error) {
    res.status(500).json({ error: "Failed to reset password." });
  }
});

module.exports = router;