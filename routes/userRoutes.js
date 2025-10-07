import { Router } from 'express';
import authorize from '../middlewares/authMiddleware.js';
import { userOnly } from '../middlewares/roleMiddleware.js';

const userRouter = Router();

/* ==============================
   📱 FEED & DISCOVERY ROUTES
================================*/
userRouter.get("/feed", (req, res) => {res.json({ message: "Get user feed" });});

userRouter.get("/discover", (req, res) => {res.json({ message: "Discover traders" });});

userRouter.get("/trader/:id", (req, res) => {res.json({ message: `View trader profile with ID: ${req.params.id}` });
});

userRouter.get("/post/:id", (req, res) => {res.json({ message: `View post with ID: ${req.params.id}` });
});

/* ==============================
   💼 SUBSCRIPTION SYSTEM
================================*/
// Subscribe to a trader
userRouter.post("/subscribe/:traderId", );

// Cancel subscription
userRouter.patch("/:subscriptionId/cancel", authorize, (req, res) => {
  res.json({ message: `Cancelled subscription: ${req.params.subscriptionId}` });
});

// Get all  subscriptions of logged-in user
userRouter.get("/", authorize, (req, res) => {
  res.json({ message: "Get user " });
});

// Get subscription details by ID
userRouter.get("/:id", authorize, (req, res) => {
  res.json({ message: `Get subscription details: ${req.params.subscriptionId}` });
});

// Get upcoming renewals
userRouter.get("/upcoming-renewals", authorize, (req, res) => {
  res.json({ message: "Get upcoming subscription renewals" });
});


/* ==============================
   💬 ENGAGEMENT ROUTES
================================*/
userRouter.post("/like/:postId", (req, res) => {
  res.json({ message: `Liked post: ${req.params.postId}` });
});

userRouter.post("/comment/:postId", (req, res) => {
  res.json({ message: `Commented on post: ${req.params.postId}` });
});

userRouter.get("/bookmark", (req, res) => {
  res.json({ message: "Get user bookmarks" });
});

userRouter.post("/tip/:traderId", (req, res) => {
  res.json({ message: `Sent tip to trader: ${req.params.traderId}` });
});

/* ==============================
   💰 WALLET ROUTES
================================*/
userRouter.post("/wallet/topup", (req, res) => {
  res.json({ message: "Wallet top-up" });
});

userRouter.get("/wallet", (req, res) => {
  res.json({ message: "Get wallet details" });
});

/* ==============================
   🚨 REPORTS
================================*/
userRouter.post("/report/:id", (req, res) => {
  res.json({ message: `Reported post or trader with ID: ${req.params.id}` });
});

export default userRouter;  