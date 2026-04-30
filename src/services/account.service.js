const { getState } = require('../config/db');
const { generateAccountNumber, generateRef } = require('../utils/id');

const BANK_CODE = process.env.BANK_CODE || '999001';
const BANK_NAME = process.env.BANK_NAME || 'Phoenix Digital Bank';

function createAccountForUser(userId) {
  const db = getState();
  const existing = db.accounts.find((a) => a.userId === userId);
  if (existing) {
    const err = new Error('Customer already has an account');
    err.status = 400;
    throw err;
  }

  const account = {
    id: `acc_${Date.now()}`,
    userId,
    accountNumber: generateAccountNumber(),
    bankCode: BANK_CODE,
    bankName: BANK_NAME,
    balanceKobo: 1500000,
    createdAt: new Date().toISOString()
  };

  db.accounts.push(account);

  db.transactions.push({
    id: `txn_${Date.now()}`,
    reference: generateRef('FUND'),
    userId,
    accountNumber: account.accountNumber,
    type: 'CREDIT',
    channel: 'SYSTEM',
    narration: 'Opening balance funding',
    amountKobo: 1500000,
    status: 'SUCCESS',
    createdAt: new Date().toISOString()
  });

  return account;
}

function getAccountByUser(userId) {
  const db = getState();
  return db.accounts.find((a) => a.userId === userId) || null;
}

function getAccountByNumber(accountNumber) {
  const db = getState();
  return db.accounts.find((a) => a.accountNumber === accountNumber) || null;
}

module.exports = { createAccountForUser, getAccountByUser, getAccountByNumber };
