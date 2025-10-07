import express from "express";
import {PORT} from "./Config/env.js";
import userRouter from "./routes/userRoutes.js";
import authRouter from "./routes/authRoutes.js";
import traderRouter from "./routes/traderRoutes.js";
import subscriptionRouter from "./routes/subscriptionRoutes.js";
import connectToDatabase from "./Database/monogdb.js";
import errorMiddleware from "./middlewares/errorMiddleware.js";
import cookieParser from "cookie-parser";
import { globalRateLimiter } from "./middlewares/rateLimiter.js";

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// apply global rate limiting middleware
app.use(globalRateLimiter);

app.use('/api/users', userRouter);
app.use('/api/auth', authRouter);
app.use('/api/traders', traderRouter);

app.use('/api/subscriptions', subscriptionRouter);

app.use(errorMiddleware);
app.get("/", (req, res) => {
    res.send("Hello World!");
});

app.listen(PORT, async() => {
    console.log(`Server is running on port on http://localhost:${PORT}`);

    await connectToDatabase();
});
 

 