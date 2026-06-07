import express from 'express';
import cors from 'cors';
import { env } from './env.js';
// Import Routes
import { authRouter } from './routes/auth.routes.js';
import { userRouter } from './routes/user.routes.js';
import { depositRouter } from './routes/deposit.routes.js';
import { rewardRouter } from './routes/reward.routes.js';
import { marketplaceRouter } from './routes/marketplace.routes.js';
import { forumRouter } from './routes/forum.routes.js';
import { reportRouter } from './routes/report.routes.js';
import { locationRouter } from './routes/location.routes.js';
import { leaderboardRouter } from './routes/leaderboard.routes.js';
import { articleRouter } from './routes/article.routes.js';
import { chatbotRouter } from './routes/chatbot.routes.js';
const app = express();
app.use(cors({
    origin: env.BETTER_AUTH_URL, // Frontend URL
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Mount Routes
app.use('/api/auth', authRouter);
app.use('/api/users', userRouter);
app.use('/api/deposits', depositRouter);
app.use('/api/rewards', rewardRouter);
app.use('/api/marketplace', marketplaceRouter);
app.use('/api/forum', forumRouter);
app.use('/api/reports', reportRouter);
app.use('/api/locations', locationRouter);
app.use('/api/leaderboard', leaderboardRouter);
app.use('/api/articles', articleRouter);
app.use('/api/chatbot', chatbotRouter);
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
});
// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal Server Error' });
});
app.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT}`);
});
