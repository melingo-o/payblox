import express from 'express';
import crypto from 'crypto';
import { pool } from '../index.js';

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const signature = req.header('x-pg-signature');
    const secret = process.env.PG_WEBHOOK_SECRET;
    const expected = crypto.createHmac('sha256', secret).update(req.body).digest('hex');
    if (signature !== expected) return res.status(400).send('bad signature');

    const event = JSON.parse(req.body.toString());
    const { id: eventId, type } = event;

    // idempotency
    try {
      await pool.query(
        `INSERT INTO webhook_events(id, type, received_at) VALUES ($1,$2,now())`,
        [eventId, type]
      );
    } catch (e) {
      if (e.code === '23505') return res.status(200).send('duplicate');
      throw e;
    }

    // minimal demo handling
    if (type === 'payment.succeeded') {
      const { merchantId, amount, currency, pg_tx_id } = event.data;
      const creditDelta = Math.round(amount * 0.001); // 0.1% 예시

      await pool.query('BEGIN');
      await pool.query(
        `INSERT INTO money_ledger(merchant_id, kind, amount, currency, ref)
         VALUES ($1,'SALE',$2,$3,$4)`,
        [merchantId, amount, currency || 'KRW', { pg_tx_id }]
      );
      await pool.query(
        `INSERT INTO credit_ledger(merchant_id, delta, reason, ref)
         VALUES ($1,$2,'EARN_ON_SALE',$3)`,
        [merchantId, creditDelta, { pg_tx_id }]
      );
      await pool.query(
        `INSERT INTO credit_wallet(merchant_id, balance)
         VALUES ($1,$2)
         ON CONFLICT (merchant_id) DO UPDATE SET balance = credit_wallet.balance + EXCLUDED.balance, updated_at = now()`,
        [merchantId, creditDelta]
      );
      await pool.query('COMMIT');
    }

    return res.status(200).send('ok');
  } catch (e) {
    console.error(e);
    try { await pool.query('ROLLBACK'); } catch {}
    return res.status(500).send('error');
  }
});

export default router;
