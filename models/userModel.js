import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'User Name is required'],
        trim: true,
        minLength: [3, 'User Name must be at least 3 characters long'],
        maxLenght: [20, 'User Name must be at most 20']
    },
    email: {
        type: String,
        required: [true, 'User Email is required'],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/\S+@\S+\.\S+/, 'Please use a valid email address'],
    },
    password: {
        type: String,
        select: false,
        required: [true, 'User Password is required'],
        minLength: [6, 'User Password must be at least 6 characters long'],
        maxLenght: [20, 'User Password must be at most 20 characters long']
    },
    role: {
        type: String,
        enum: ['user', 'trader', 'admin'],
        default: 'user'
    },
    avatar: {
        type: String
    },
    bio: {
        type: String
    },
    isMfaActive: {
        type: Boolean,
        default: false
    },
    twoFactorAuthenticationSecret: {
        type: String,
        default: ""
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    isLoggedIn: {
        type: Boolean,
        default: false
    },
    jwtToken: { type: String, default: null },
    // OTP fields
    otpHash: {
        type: String,
        default: null
    },
    otpExpiry: {
        type: Date,
        default: null
    },
    otpAttempts: {
        type: Number,
        default: 0
    },
    lastOtpSentAt: {
        type: Date,
        default: null
    },

}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User; 