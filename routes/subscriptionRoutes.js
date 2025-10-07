import { Router } from "express";
import authorize from "../middlewares/authMiddleware.js";

const subscriptionRouter = Router();

// Create a new subscription
subscriptionRouter.post("/", authorize, (req, res) => res.send({ title: "CREATE Subscription" }));

// Get all subscriptions
subscriptionRouter.get("/", (req, res) => res.send({ title: "GET all Subscriptions" }));

// Get subscription details by ID
subscriptionRouter.get("/:id", (req, res) => res.send({ title: "GET subscription details" }));

// Update a subscription
subscriptionRouter.put("/:id", (req, res) => res.send({ title: "UPDATE Subscription" }));

// Delete a subscription
subscriptionRouter.delete("/:id", (req, res) => res.send({ title: "DELETE Subscription" }));

// Get subscriptions of a specific user
subscriptionRouter.get("/user/:id", authorize, (req, res) => res.send({ title: "GET User Subscriptions" }));

// Cancel a subscription
subscriptionRouter.put("/:id/cancel", (req, res) => res.send({ title: "CANCEL Subscription" }));

// Get upcoming renewals
subscriptionRouter.get("/upcoming-renewals", (req, res) => res.send({ title: "GET Upcoming Renewals" }));

export default subscriptionRouter;