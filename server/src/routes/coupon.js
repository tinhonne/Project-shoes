const express = require('express');
const router = express.Router();

const controllerCoupon = require('../controllers/couponController');

router.post('/api/create-coupon', controllerCoupon.createCoupon);
router.get('/api/coupon', controllerCoupon.getCoupons);
router.get('/api/coupons', controllerCoupon.getAllCoupon);
router.delete('/api/delete-coupon', controllerCoupon.deleteCoupon);

module.exports = router;
