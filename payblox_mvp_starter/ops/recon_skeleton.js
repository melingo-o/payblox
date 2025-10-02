// ops/recon_skeleton.js
// 의사코드: PG/VAN 리포트 vs 내부 원장 대사
import 'dotenv/config';
import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

async function run() {
  const { rows } = await pool.query(`INSERT INTO recon_runs DEFAULT VALUES RETURNING id`);
  const runId = rows[0].id;

  // TODO: PG/VAN API 에서 tx 리스트 가져오기
  const pgReport = []; // [{id, amount, merchantId, occurred_at}, ...]

  for (const tx of pgReport) {
    const q = await pool.query(
      `SELECT id FROM money_ledger
       WHERE ref->>'pg_tx_id' = $1 AND amount = $2`,
      [tx.id, tx.amount]
    );
    if (!q.rowCount) {
      await pool.query(
        `INSERT INTO recon_issues(pg_id, reason, payload) VALUES ($1,$2,$3)`,
        [tx.id, 'MISSING_INTERNAL', tx]
      );
      // TODO: Slack/Email 알림
    }
  }

  await pool.query(`UPDATE recon_runs SET finished_at = now() WHERE id=$1`, [runId]);
  console.log('[recon] done run', runId);
  process.exit(0);
}

run().catch(e => { console.error(e); process.exit(1); });
