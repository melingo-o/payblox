import express from 'express';
const router = express.Router();

// 기본: D+3 VAN 흐름(placeholder)
// 즉시정산: PG 호스티드 checkout 링크 생성(placeholder)

router.post('/create-checkout', async (req, res) => {
  const { amount, currency = 'KRW', merchantId } = req.body || {};
  // TODO: PG API 연동하여 checkoutUrl 생성
  const checkoutUrl = 'https://pg.example/checkout/demo';
  const paymentId = 'pay_' + Date.now();
  return res.json({ checkoutUrl, paymentId });
});

export default router;
