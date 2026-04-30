const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const { history } = require('../controllers/transaction.controller');

router.get('/me', auth, history);

module.exports = router;
