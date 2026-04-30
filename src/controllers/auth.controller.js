const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');

const { getState } = require('../config/db');
const { verifyBvn, verifyNin } = require('../services/nibss.service');
const { createAccountForUser, getAccountByUser } = require('../services/account.service');

const registerValidators = [
  body('fullName').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('bvn').optional().isString(),
  body('nin').optional().isString()
];

async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: 'Validation failed', errors: errors.array() });
    }

    const { fullName, email, password, bvn, nin } = req.body;
    if (!bvn && !nin) {
      return res.status(400).json({ message: 'Either BVN or NIN is required for onboarding' });
    }

    const db = getState();
    const existing = db.users.find((u) => u.email === email);
    if (existing) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    let verification;
    let verificationType;

    if (bvn) {
      verification = await verifyBvn(bvn);
      verificationType = 'BVN';
    } else {
      verification = await verifyNin(nin);
      verificationType = 'NIN';
    }

    if (!verification.verified) {
      return res.status(400).json({ message: 'Verification failed' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = {
      id: `usr_${Date.now()}`,
      fullName,
      email,
      passwordHash: hashed,
      bvn: bvn || null,
      nin: nin || null,
      verificationType,
      isVerified: true,
      createdAt: new Date().toISOString()
    };
    db.users.push(user);

    const account = createAccountForUser(user.id);

    const token = jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      message: 'Onboarding successful',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        isVerified: user.isVerified
      },
      account,
      token
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const db = getState();
    const user = db.users.find((u) => u.email === email);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ sub: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
    return res.json({
      message: 'Login successful',
      token
    });
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  const account = getAccountByUser(req.user.id);
  res.json({
    user: {
      id: req.user.id,
      fullName: req.user.fullName,
      email: req.user.email,
      bvn: req.user.bvn,
      nin: req.user.nin,
      verificationType: req.user.verificationType,
      isVerified: req.user.isVerified
    },
    account
  });
}

module.exports = { registerValidators, register, login, me };
