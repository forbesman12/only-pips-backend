import TraderProfile from "../models/traderModel.js";
import User from "../models/userModel.js";
import Post from "../models/postModel.js";
import Subscription from "../models/subscriptionModel.js";

// @desc    Upgrade a normal user to trader
// @route   POST /api/traders/upgrade
// @access  Private (User only)
export const upgradeToTrader = async (req, res, next) => {
    try {
        const userId = req.user.id; // from authorize middleware
        const { traderName, bio, subscriptionPlans } = req.body;


        if (!traderName || !bio || !subscriptionPlans || !Array.isArray(subscriptionPlans) || subscriptionPlans.length === 0) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const existingUser = await User.findOne({ $or: [{ traderName}]});
        if (existingUser) {
            return res.status(400).json({
                success: false,
                error: "Name Taken, change trader name ",
            });
        }
        // Validate each subscription plan
        for (const plan of subscriptionPlans) {
            if (!plan.durationMonths || !plan.price) {
                return res.status(400).json({ message: "Each subscription plan must have durationMonths and price" });
            }
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ message: "User not found" });

        if (user.role === 'trader') {
            return res.status(400).json({ message: 'You are already a trader.' });
        }

        const existingProfile = await TraderProfile.findOne({ user: userId });
        if (existingProfile) {
            return res.status(400).json({ message: "Trader profile already exists" });
        }

        const newProfile = await TraderProfile.create({
            user: userId,
            traderName,
            bio: bio || "",
            subscriptionPlans
        });
        user.role = "trader";
        await user.save();

        res.status(201).json({
            message: "Upgraded to trader successfully",
            profile: newProfile,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
        next(error);
    }
};


// @desc    Get logged-in trader profile
// @route   GET /api/traders/profile
// @access  Private (Trader)
export const getTraderProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const profile = await TraderProfile.findOne({ user: userId });
        res.status(200).json(profile);
    } catch (error) {
        res.status(500).json({ message: error.message });
        next(error);
    }
};


/// @desc    Update trader profile (safe version)
// @route   PATCH /api/traders/profile/update
// @access  Private (Trader)
export const updateTraderProfile = async (req, res) => {
    try {
        const userId = req.user.id;

        // Only allow specific fields to be updated
        const allowedFields = [
            'traderName',
            'bio',
            'profileImage',
            'coverImage',
            'subscriptionPlans',
            'payoutMethod',
            'payoutDetails',
            'mt5AccountId',
            'mt5Broker',
            'tradingStyle',
            'experienceLevel',
            'visibility',
            'notificationsEnabled'
        ];

        const updates = {};
        for (const key in req.body) {
            if (allowedFields.includes(key)) {
                updates[key] = req.body[key];
            }
        }

        const profile = await TraderProfile.findOne({ user: userId });
        if (!profile) {
            return res.status(404).json({ message: 'Trader profile not found' });
        }

        // Prevent changing MT5 info if already verified
        if (profile.mt5Verified && (updates.mt5AccountId || updates.mt5Broker)) {
            return res.status(400).json({
                message: 'Cannot change MT5 details after verification. Please request re-verification.'
            });
        }

        // Apply updates safely
        Object.assign(profile, updates);
        await profile.save();

        const updatedProfile = await TraderProfile.findOne({ user: userId }).select("-__v");
        res.status(200).json({
            message: "Trader profile updated successfully",
            profile: updatedProfile
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export const createPost = async (req, res) => {
    try {
        const userId = req.user.id;

        const traderProfile = await TraderProfile.findOne({ user: userId });
        if (!traderProfile) {
            return res.status(403).json({ message: "You must be a trader to post" });
        }

        const { caption, media, tradeDetails, isPremium, visibility } = req.body;

        const post = await Post.create({
            trader: traderProfile._id,
            caption,
            media,
            tradeDetails,
            isPremium,
            isSignal: !!req.body.tradeDetails,
            visibility,
        });

        res.status(201).json({
            message: "Post created successfully",
            post,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error. Please try again later." });
    }
};


export const editPost = async (req, res) => {
    try {
        const userId = req.user.id;
        const { id } = req.params;
        const updates = req.body;

        const post = await Post.findById(id).populate('trader');

        if (!post) {
            return res.status(404).json({ message: 'Post not found' });
        }

        // Ensure trader owns this post
        if (post.trader.user.toString() !== userId) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Only allow edit if post is a signal
        if (!post.isSignal) {
            return res.status(403).json({ message: 'Only signal posts can be edited' });
        }

        // Allowed signal fields to edit
        const allowedUpdates = ['tradeDetails', 'caption'];
        for (const key in updates) {
            if (allowedUpdates.includes(key)) post[key] = updates[key];
        }

        await post.save();

        res.status(200).json({
            message: 'Signal updated successfully',
            post
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a post
// @route   DELETE /api/traders/post/:id
// @access  Private (Trader)
export const deletePost = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const postId = req.params.id;

        const traderProfile = await TraderProfile.findOne({ user: userId });
        if (!traderProfile) {
            return res.status(403).json({ message: "You must be a trader to delete posts" });
        }

        const post = await Post.findById(postId);
        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Ensure the trader owns this post
        if (post.trader.toString() !== traderProfile._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this post" });
        }

        // Optional: prevent deletion of signal posts
        if (post.isSignal) {
            return res.status(403).json({ message: "Signal posts cannot be deleted" });
        }

        await post.deleteOne();

        res.status(200).json({ message: "Post deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
        next(error);
    }
};

// @desc    Get all posts of logged-in trader
// @route   GET /api/traders/posts
// @access  Public
export const getTraderPosts = async (req, res, next) => {
    try {
        const userId = req.user.id;

        // Check if the user is a trader
        const traderProfile = await TraderProfile.findOne({ user: userId });
        if (!traderProfile) {
            return res.status(403).json({ message: "You must be a trader to view posts" });
        }

        const posts = await Post.find({
            trader: traderProfile._id, deleted: { $ne: true }, visibility: { $ne: "draft" }
        })
            .sort({ createdAt: -1 }) // newest first
            .select('_id media views');

        res.status(200).json({ posts });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
        next(error);
    }
};

// @desc    Get a single post of logged-in trader
// @route   GET /api/traders/post/:id
// @access  Public
export const getTraderPostById = async (req, res) => {
    try {
        const userId = req.user?.id; // optional for public
        const postId = req.params.id;

        const post = await Post.findById(postId)
            .populate("trader", "traderName profileImage verifiedTrader");

        if (!post) {
            return res.status(404).json({ message: "Post not found" });
        }
        // Prevent viewing deleted posts
        if (post.deleted) {
            return res.status(404).json({ message: "Post not found" });
        }

        // Public post → send lightweight preview
        if (post.visibility === "public") {
            const preview = {
                _id: post._id,
                caption: post.caption,
                media: post.media,
                createdAt: post.createdAt,
                visibility: post.visibility,
                trader: post.trader,
                isSignal: post.isSignal,
                views: post.views
            };
            return res.status(200).json({ post: preview });
        }

        // Subscribers-only → check subscription
        if (post.visibility === "subscribers") {
            if (!userId) {
                return res.status(401).json({ message: "Login required to view this post" });
            }

            const isSubscribed = await Subscription.findOne({
                user: userId,
                trader: post.trader._id,
                status: "active"
            });

            if (!isSubscribed) {
                return res.status(403).json({ message: "You must be subscribed to view this post" });
            }
            // Increment views safely
            post.views = (post.views || 0) + 1;
            await post.save();
            // Return full post for subscribers
            return res.status(200).json({ post });
        }

        // Trader viewing their own post → full post
        if (userId) {
            const traderProfile = await TraderProfile.findOne({ user: userId });
            if (traderProfile && post.trader._id.toString() === traderProfile._id.toString()) {
                return res.status(200).json({ post });
            }
        }

        return res.status(403).json({ message: "Not authorized to view this post" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};
