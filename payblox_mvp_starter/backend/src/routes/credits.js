import express from 'express';
import { pool } from '../index.js';

const router = express.Router();

router.get('/balance', async (req, res) => {
  const { merchantId } = req.query;
  const q = await pool.query(`SELECT balance FROM credit_wallet WHERE merchant_id=$1`, [merchantId]);
  const balance = q.rowCount ? Number(q.rows[0].balance) : 0;
  return res.json({ merchantId, balance });
});

router.post('/use', async (req, res) => {
  const { merchantId, amount, reason = 'SERVICE_USE', ref = {} } = req.body || {};
  if (!merchantId || !amount || amount <= 0) return res.status(400).send('bad args');
  await pool.query('BEGIN');
  const q = await pool.query(`SELECT balance FROM credit_wallet WHERE merchant_id=$1 FOR UPDATE`, [merchantId]);
  const balance = q.rowCount ? Number(q.rows[0].balance) : 0;
  if (balance < amount) {
    await pool.query('ROLLBACK');
    return res.status(400).send('insufficient credits');
  }
  await pool.query(`INSERT INTO credit_ledger(merchant_id, delta, reason, ref) VALUES ($1,$2,$3,$4)`, [merchantId, -amount, reason, ref]);
  await pool.query(`UPDATE credit_wallet SET balance = balance - $1, updated_at=now() WHERE merchant_id=$2`, [amount, merchantId]);
  await pool.query('COMMIT');
  return res.json({ merchantId, used: amount, reason });
});

export default router;
