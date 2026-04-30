const router = require('express').Router();
const { body } = require('express-validator');
const auth = require('../middlewares/auth.middleware');
const { registerValidators, register, login, me } = require('../controllers/auth.controller');

router.post('/register', registerValidators, register);
router.post('/login', [body('email').isEmail(), body('password').notEmpty()], login);
router.get('/me', auth, me);

module.exports = router;
