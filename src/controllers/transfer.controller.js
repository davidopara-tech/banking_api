const { body, validationResult } = require('express-validator');
const { toKobo, toNaira } = require('../utils/money');
const {
  nameEnquiry,
  intraTransfer,
  interTransfer,
  getTransactionStatus
} = require('../services/transfer.service');
const { getAccountByUser } = require('../services/account.service');

const nameEnquiryValidators = [
  body('accountNumber').isString().notEmpty()
];

const intraValidators = [
  body('receiverAccountNumber').isString().notEmpty(),
  body('amount').isNumeric().custom((value) => Number(value) > 0),
  body('narration').optional().isString()
];

const interValidators = [
  body('destinationBankCode').isString().notEmpty(),
  body('destinationAccountNumber').isString().notEmpty(),
  body('amount').isNumeric().custom((value) => Number(value) > 0),
  body('narration').optional().isString()
];

function enquiry(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });

  const result = nameEnquiry(req.body.accountNumber);
  return res.json(result);
}

function intra(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });

    const { receiverAccountNumber, amount, narration } = req.body;
    const senderAccount = getAccountByUser(req.user.id);
    if (!senderAccount) return res.status(404).json({ message: 'Sender account not found' });

    const ref = intraTransfer(
      req.user.id,
      receiverAccountNumber,
      toKobo(amount),
      narration || 'Intra-bank transfer'
    );

    return res.json({
      message: 'Transfer successful',
      reference: ref.reference,
      senderBalance: toNaira(senderAccount.balanceKobo)
    });
  } catch (err) {
    next(err);
  }
}

function inter(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: 'Validation failed', errors: errors.array() });

    const { destinationBankCode, destinationAccountNumber, amount, narration } = req.body;
    const senderAccount = getAccountByUser(req.user.id);
    if (!senderAccount) return res.status(404).json({ message: 'Sender account not found' });

    const result = interTransfer(
      req.user.id,
      destinationBankCode,
      destinationAccountNumber,
      toKobo(amount),
      narration || 'Inter-bank transfer'
    );

    return res.json({
      message: result.message,
      reference: result.reference,
      senderBalance: toNaira(senderAccount.balanceKobo)
    });
  } catch (err) {
    next(err);
  }
}

function status(req, res, next) {
  try {
    const transaction = getTransactionStatus(req.params.reference, req.user.id);
    res.json(transaction);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  nameEnquiryValidators,
  intraValidators,
  interValidators,
  enquiry,
  intra,
  inter,
  status
};
