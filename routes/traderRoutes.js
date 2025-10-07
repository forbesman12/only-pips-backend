
import { Router } from 'express';
import authorize from '../middlewares/authMiddleware.js';
import { traderOnly } from '../middlewares/roleMiddleware.js';
import {
    upgradeToTrader,
    getTraderProfile,
    updateTraderProfile, 
    createPost, 
    editPost, deletePost, getTraderPosts, getTraderPostById

} from '../Controllers/traderController.js';
import { validatePost } from '../middlewares/validatePost.js';

const traderRouter = Router();

// ---- Trader Profile ----
traderRouter.post('/upgrade', authorize, upgradeToTrader);
traderRouter.get('/profile', authorize, traderOnly, getTraderProfile);
traderRouter.patch('/profile/update', authorize, traderOnly, updateTraderProfile);

// ---- Posts ----
traderRouter.post('/post', authorize, traderOnly, createPost, validatePost,);
traderRouter.patch('/post/:id', authorize, traderOnly, editPost, validatePost);

traderRouter.get('/posts', authorize, getTraderPosts);
traderRouter.get('/post/:id', authorize, getTraderPostById);

traderRouter.delete('/post/:id', authorize, traderOnly, deletePost);

// ---- Subscribers & Earnings ----
traderRouter.get('/subscribers');
traderRouter.get('/followers');
traderRouter.get('/earnings',);
traderRouter.post('/withdraw',);
traderRouter.get('/transactions',);

// ---- Analytics ----
traderRouter.get('/analytics/engagement',);
traderRouter.get('/analytics/revenue',);

// ---- Settings ----
traderRouter.post('/settings',);
traderRouter.get('/notifications',);
traderRouter.delete('/delete-account',);
traderRouter.get('/settings',);


export default traderRouter;