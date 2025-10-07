import mongoose from "mongoose";

const traderProfileSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            unique: true
        },

        traderName: {
            type: String,
            trim: true,
            required: true
        },

        bio: {
            type: String,
            trim: true,
            maxlength: 300
        },
        profileImage: { type: String, default: '' },
        coverImage: { type: String, default: '' },

        subscriptionPlans: {
            type: [
                {
                    durationMonths: { type: Number, required: true },
                    price: { type: Number, required: true },
                    description: { type: String }
                }
            ],
            required: true,
            validate: {
                validator: function (plans) {
                    return plans && plans.length > 0;
                },
                message: "At least one subscription plan is required"
            }
        },

        totalSubscribers: { type: Number, default: 0 },
        totalEarnings: { type: Number, default: 0 },
        balance: { type: Number, default: 0 },

        // 🏦 Payout Settings
        payoutMethod: {
            type: String,
            enum: ['bank', 'crypto', 'paypal'],
            default: 'bank'
        },
        payoutDetails: {
            accountName: String,
            accountNumber: String,
            bankName: String,
            cryptoAddress: String,
            paypalEmail: String
        },

        mt5AccountId: {
            type: String,
            required: false
        },
        mt5Broker: {
            type: String,
            required: false
        },
        mt5Verified: { type: Boolean, default: false },
        tradingStyle: {
            type: String,
            enum: ['scalper', 'swing', 'day trader', 'long term', 'other'],
            default: 'other'
        },
        experienceLevel: {
            type: String,
            enum: ['beginner', 'intermediate', 'expert'],
            default: 'intermediate'
        },
        winRate: { type: Number, default: 0 },
        totalTrades: { type: Number, default: 0 },
        averageReturn: { type: Number, default: 0 },

        views: { type: Number, default: 0 },
        engagementScore: { type: Number, default: 0 },
        rating: { type: Number, default: 0 },
        followersCount: { type: Number, default: 0 },

        // 🔔 Notifications
        autoRenewSubscribers: { type: Boolean, default: true },
        visibility: {
            type: String,
            enum: ['public', 'private'],
            default: 'public'
        },
        notificationsEnabled: { type: Boolean, default: true },

        verifiedTrader: { type: Boolean, default: false },
        suspended: { type: Boolean, default: false },
        deactivatedAt: { type: Date }
    },
    { timestamps: true }
);

const TraderProfile = mongoose.model('TraderProfile', traderProfileSchema);
export default TraderProfile;