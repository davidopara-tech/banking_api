const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const { getMyAccount, checkBalance, getAccountDetails } = require('../controllers/account.controller');

router.get('/me', auth, getMyAccount);
router.get('/balance', auth, checkBalance);
router.get('/lookup/:accountNumber', auth, getAccountDetails);

module.exports = router;
