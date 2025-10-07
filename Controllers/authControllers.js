import mongoose from "mongoose";
import jwt from 'jsonwebtoken';
import bcrypt from "bcryptjs";

import User from "../models/userModel.js";
import { JWT_SECRET, JWT_EXPIRES_IN } from "../Config/env.js";
import { sendOtpEmail } from '../utils/sendOtpEmail.js'


const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

// .......................Signup user..................
export const signUp = async (req, res, next) => {
    try {
        const { name, email, password, role, avatar } = req.body;
        // validate inputs
        if (!name || !email || !password) {
            return res.status(400).json({ success: false, error: "Please enter all fields", });
        }
        // check if user already exists
        const existingUser = await User.findOne({ $or: [{ email }, { name }], });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: "User already exists, change name or email",
            });
        }
        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Generate OTP for email verification
        const otp = generateOtp();
        const otpHash = await bcrypt.hash(otp, 10);
        const otpExpiry = new Date(Date.now() + 4 * 60 * 1000);

        console.log("Registration started"); console.log("name:", name); console.log("Email:", email);
        console.log("Role:", role);
        console.log("OTP:", otp);
        console.log("OTP expiry:", otpExpiry);
        // create new user
        const newUser = new User({
            name, email, password: hashedPassword, role, avatar, isMfaActive: false, isVerified: false, otpHash, otpExpiry, otpAttempts: 0, lastOtpSentAt: new Date(),
        });
        await newUser.save();
        await sendOtpEmail(email, otp);
        res.status(201).json({
            success: true,
            message:
                "User registered successfully. Please verify your email with the OTP sent.",
            userId: newUser._id,
            ...(process.env.NODE_ENV === "development" && { otp, otpExpiry }),
        });
    } catch (error) {
        console.error("Register error:", error);
        next(error);
    }
};

// .......................Resend OTP to user..................
export const resendRegisterOtp = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email)
            return res.status(400).json({ message: "Email is required" });

        const user = await User.findOne({ email });
        if (!user)
            return res.status(404).json({ message: "User not found" });

        if (user.isVerified)
            return res.status(400).json({ message: "Email already verified" });

        // Prevent spam: allow resend only every 30 seconds
        if (user.lastOtpSentAt && Date.now() - user.lastOtpSentAt.getTime() < 30 * 1000) {
            const waitTime = Math.ceil((30 * 1000 - (Date.now() - user.lastOtpSentAt.getTime())) / 1000);
            return res.status(429).json({ message: `Please wait ${waitTime}s before requesting another OTP` });
        }

        // Generate new OTP
        const otp = generateOtp();
        const otpHash = await bcrypt.hash(otp, 10);
        const otpExpiry = new Date(Date.now() + 4 * 60 * 1000);

        // Update user OTP info
        user.otpHash = otpHash;
        user.otpExpiry = otpExpiry;
        user.lastOtpSentAt = new Date();
        user.otpAttempts = 0;
        await user.save();

        // Send new OTP via email
        await sendOtpEmail(email, otp);

        res.status(200).json({
            success: true,
            message: "New OTP sent successfully",
            ...(process.env.NODE_ENV === "development" && { otp }), // show OTP only in dev
        });
    } catch (error) {
        console.error("resendRegisterOtp error:", error);
        next(error);
    }
};

// .......................Verify OTP for user..................
export const verifyRegisterOtp = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) { return res.status(400).json({ message: "Email and OTP are required" }) };
        const user = await User.findOne({ email });
        if (!user || !user.otpHash) { return res.status(400).json({ message: "Invalid request or no pending OTP" }) };
        if (!user.otpExpiry || user.otpExpiry < new Date()) {
            return res.status(400).json({ message: "OTP expired. Please request a new one." });
        }
        const isMatch = await bcrypt.compare(otp, user.otpHash);
        if (!isMatch) {
            user.otpAttempts = (user.otpAttempts || 0) + 1;
            await user.save();
            return res.status(400).json({ message: "Invalid OTP" });
        }
        user.isVerified = true;
        user.otpHash = null;
        user.otpExpiry = null;
        user.otpAttempts = 0;
        user.lastOtpSentAt = null;
        await user.save();

        res.status(200).json({
            success: true,
            message: "Email verified successfully. You can now log in.",
        });
    } catch (error) {
        console.error("verifyRegisterOtp error:", error);
        res.status(500).json({ message: "Error verifying registration OTP", error: error.message });
        next(error);
    }

};


export const signIn = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required" });
        }
        const user = await User.findOne({ email }).select("+password");

        if (!user) return res.status(400).json({ message: "Invalid email or password" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

        if (!user.isVerified) {
            return res.status(400).json({ message: "Email not verified. Please verify your email." });
        }
        // Generate OTP
        const otp = generateOtp();
        const otpHash = await bcrypt.hash(otp, 10);


        // Update user OTP info
        user.otpHash = otpHash;
        user.otpExpiry = new Date(Date.now() + 5 * 60 * 1000); // valid 5 minutes
        user.otpAttempts = 0;
        user.lastOtpSentAt = new Date();
        await user.save();

        // Send OTP via email
        await sendOtpEmail(user.email, otp);

        res.status(200).json({ message: "OTP sent to your email. Please verify to complete login.", ...(process.env.NODE_ENV === "development" && { otp }), });

    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ message: "Error logging in", error: error.message });
        next(error);
    }
};

export const verifyLoginOtp = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) { return res.status(400).json({ message: "Email and OTP are required" }) };
        const user = await User.findOne({ email });
        if (!user || !user.otpHash) { return res.status(400).json({ message: "Invalid request or no pending OTP" }) };
        if (!user.otpExpiry || user.otpExpiry < new Date()) {
            return res.status(400).json({ message: "OTP expired. Please request a new one." });
        }
        const isMatch = await bcrypt.compare(otp, user.otpHash);
        if (!isMatch) {
            user.otpAttempts = (user.otpAttempts || 0) + 1;
            await user.save();
            return res.status(400).json({ message: "Invalid OTP" });
        }

        user.isLoggedIn = true;
        user.otpHash = null;
        user.otpExpiry = null;
        user.otpAttempts = 0;
        user.lastOtpSentAt = null;

        // Generate JWT token
        const payload = {
            id: user._id,
            email: user.email,
            role: user.role
        };
        const token = jwt.sign(payload, process.env.JWT_SECRET || 'jwtsecret', { expiresIn: '7d' });
        user.jwtToken = token;


        await user.save();

        res.status(200).json({
            success: true,
            message: "OTP verified successfully. User is logged in.",
            token: `Bearer ${token}`,
            user: {
                id: user._id,
                email: user.email,
                role: user.role
            },
        });
    } catch (error) {
        console.error("verifyLoginOtp error:", error);
        res.status(500).json({ message: "Error verifying login OTP", error: error.message });
        next(error);
    }
}

export const resendLoginOtp = async (req, res, next) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: "Email is required" });

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ message: "User not found" });

        if (user.isLoggedIn) return res.status(400).json({ message: "User already logged in" });

        // Prevent spam: allow resend only every 30 seconds
        if (user.lastOtpSentAt && Date.now() - user.lastOtpSentAt.getTime() < 30 * 1000) {
            const waitTime = Math.ceil((30 * 1000 - (Date.now() - user.lastOtpSentAt.getTime())) / 1000);
            return res.status(429).json({ message: `Please wait ${waitTime}s before requesting another OTP` });
        }
        // Generate new OTP
        const otp = generateOtp();
        const otpHash = await bcrypt.hash(otp, 10);
        const otpExpiry = new Date(Date.now() + 4 * 60 * 1000);

        // Update user OTP info
        user.otpHash = otpHash;
        user.otpExpiry = otpExpiry;
        user.lastOtpSentAt = new Date();
        user.otpAttempts = 0;
        await user.save();

        // Send new OTP via email
        await sendOtpEmail(email, otp);

        res.status(200).json({
            success: true,
            message: "New OTP sent successfully",
            ...(process.env.NODE_ENV === "development" && { otp }), // show OTP only in dev
        });

    } catch (error) {
        console.error("resendLoginOtp error:", error);
        next(error);
    }
};

export const signOut = async (req, res, next) => {
    try {
        // Make sure user is attached from middleware
        if (!req.user) {
            return res.status(401).json({ message: "Not authenticated" });
        }

        // Update user status
        req.user.isLoggedIn = false;
        await req.user.save();

        // Tell frontend to remove token
        res.status(200).json({
            message: "User signed out successfully",
            clearToken: true,
        });

    } catch (error) {
        console.error("Sign out error:", error);
        next(error);
    }
};

