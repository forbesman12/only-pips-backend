import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
    {
        // 🔗 The trader who made the post
        trader: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'TraderProfile',
            required: true
        },

        // 📜 Content
        caption: {
            type: String,
            trim: true,
            maxlength: 1000
        },

        media: [
            {
                type: {
                    type: String,
                    enum: ['image', 'chart'],
                    default: 'image'
                },
                url: { type: String, required: true }
            }
        ],

        // 💹 Trade Information (Optional)
        tradeDetails: {
            pair: { type: String, trim: true }, // e.g. "EUR/USD"
            direction: { type: String, enum: ['buy', 'sell'] },
            entryPrice: Number,
            takeProfit: Number,
            stopLoss: Number,
            result: { type: String, enum: ['win', 'loss', 'open'], default: 'open' }
        },
        isSignal: {
            type: Boolean,
            default: false
        },

        // 💬 Engagement
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        comments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Comment' }],
        views: { type: Number, default: 0 },
        shares: { type: Number, default: 0 },

        // 💰 Monetization
        isPremium: { type: Boolean, default: false }, // only visible to subscribers

        // 👁️ Analytics
        views: { type: Number, default: 0 },
        engagementScore: { type: Number, default: 0 },

        // ⚙️ Status
        visibility: {
            type: String,
            enum: ['public', 'subscribers', 'private'],
            default: 'public'
        },
        active: { type: Boolean, default: true }
    },
    { timestamps: true }
);

const Post = mongoose.model('Post', postSchema);
export default Post;