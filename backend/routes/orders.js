const router = require('express').Router();
const c = require('../controllers/orderController');
const { protect, admin } = require('../middleware/auth');

router.post('/', protect, c.create);
router.get('/mine', protect, c.mine);
router.get('/', protect, admin, c.all);
router.put('/:id/status', protect, admin, c.updateStatus);

module.exports = router;
