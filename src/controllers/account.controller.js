const { getAccountByUser, getAccountByNumber } = require('../services/account.service');
const { toNaira } = require('../utils/money');

function getMyAccount(req, res) {
  const account = getAccountByUser(req.user.id);
  if (!account) return res.status(404).json({ message: 'Account not found' });

  res.json({
    account: {
      ...account,
      balance: toNaira(account.balanceKobo)
    }
  });
}

function checkBalance(req, res) {
  const account = getAccountByUser(req.user.id);
  if (!account) return res.status(404).json({ message: 'Account not found' });

  res.json({
    accountNumber: account.accountNumber,
    balance: toNaira(account.balanceKobo),
    currency: 'NGN'
  });
}

function getAccountDetails(req, res) {
  const account = getAccountByNumber(req.params.accountNumber);
  if (!account) return res.status(404).json({ message: 'Account not found' });
  res.json({
    accountNumber: account.accountNumber,
    bankCode: account.bankCode,
    bankName: account.bankName,
    status: 'ACTIVE'
  });
}

module.exports = { getMyAccount, checkBalance, getAccountDetails };
