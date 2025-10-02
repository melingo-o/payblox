import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { Pool } from 'pg';
import crypto from 'crypto';
import bodyParser from 'body-parser';

import healthRouter from './routes/health.js';
import webhookRouter from './routes/webhook.js';
import paymentsRouter from './routes/payments.js';
import creditsRouter from './routes/credits.js';
import settlementsRouter from './routes/settlements.js';

const app = express();

// raw body for webhook HMAC verification
app.use('/webhook', bodyParser.raw({ type: 'application/json' }));
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') ?? true }));

export const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

app.use('/health', healthRouter);
app.use('/webhook', webhookRouter);
app.use('/payments', paymentsRouter);
app.use('/credits', creditsRouter);
app.use('/settlements', settlementsRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`[payblox] listening on ${port}`));
