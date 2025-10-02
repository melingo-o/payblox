import express from 'express';
const router = express.Router();

// 기본 D+3(VAN) 정산은 배치/백오피스에서 처리(placeholder)

router.post('/request', async (req, res) => {
  const { merchantId, amount } = req.body || {};
  // TODO: 조기정산 API 연동 또는 내부 선지급 지갑 모델
  const requestId = 'stl_' + Date.now();
  return res.json({ requestId, status: 'REQUESTED' });
});

export default router;
