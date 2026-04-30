const { getState } = require('../config/db');
const { getAccountByNumber } = require('./account.service');
const { generateRef } = require('../utils/id');

function nameEnquiry(accountNumber) {
  const db = getState();
  const account = getAccountByNumber(accountNumber);

  if (account) {
    const user = db.users.find((u) => u.id === account.userId);
    return {
      found: true,
      accountName: user.fullName,
      accountNumber: account.accountNumber,
      bankCode: account.bankCode,
      bankName: account.bankName
    };
  }

  return {
    found: false,
    accountName: null,
    accountNumber,
    bankCode: null,
    bankName: null
  };
}

function debitCredit({ senderAccount, receiverAccount, amountKobo, narration, type }) {
  const db = getState();

  senderAccount.balanceKobo -= amountKobo;
  receiverAccount.balanceKobo += amountKobo;

  const reference = generateRef(type === 'INTRA' ? 'INTRA' : 'INTER');

  db.transactions.push({
    id: `txn_${Date.now()}_${Math.random()}`,
    reference,
    userId: senderAccount.userId,
    accountNumber: senderAccount.accountNumber,
    type: 'DEBIT',
    channel: type,
    narration,
    amountKobo,
    status: 'SUCCESS',
    counterpartAccountNumber: receiverAccount.accountNumber,
    createdAt: new Date().toISOString()
  });

  db.transactions.push({
    id: `txn_${Date.now()}_${Math.random()}`,
    reference,
    userId: receiverAccount.userId,
    accountNumber: receiverAccount.accountNumber,
    type: 'CREDIT',
    channel: type,
    narration,
    amountKobo,
    status: 'SUCCESS',
    counterpartAccountNumber: senderAccount.accountNumber,
    createdAt: new Date().toISOString()
  });

  return reference;
}

function intraTransfer(senderUserId, receiverAccountNumber, amountKobo, narration) {
  const db = getState();
  const senderAccount = db.accounts.find((a) => a.userId === senderUserId);
  if (!senderAccount) {
    const err = new Error('Sender account not found');
    err.status = 404;
    throw err;
  }

  const receiverAccount = db.accounts.find((a) => a.accountNumber === receiverAccountNumber);
  if (!receiverAccount) {
    const err = new Error('Recipient account not found');
    err.status = 404;
    throw err;
  }

  if (senderAccount.accountNumber === receiverAccount.accountNumber) {
    const err = new Error('Cannot transfer to the same account');
    err.status = 400;
    throw err;
  }

  if (senderAccount.balanceKobo < amountKobo) {
    const err = new Error('Insufficient funds');
    err.status = 400;
    throw err;
  }

  const reference = debitCredit({
    senderAccount,
    receiverAccount,
    amountKobo,
    narration,
    type: 'INTRA'
  });

  return { reference };
}

function interTransfer(senderUserId, destinationBankCode, destinationAccountNumber, amountKobo, narration) {
  const db = getState();
  const senderAccount = db.accounts.find((a) => a.userId === senderUserId);
  if (!senderAccount) {
    const err = new Error('Sender account not found');
    err.status = 404;
    throw err;
  }

  if (senderAccount.balanceKobo < amountKobo) {
    const err = new Error('Insufficient funds');
    err.status = 400;
    throw err;
  }

  const reference = generateRef('INTER');
  senderAccount.balanceKobo -= amountKobo;

  db.transactions.push({
    id: `txn_${Date.now()}_${Math.random()}`,
    reference,
    userId: senderAccount.userId,
    accountNumber: senderAccount.accountNumber,
    type: 'DEBIT',
    channel: 'INTER',
    narration,
    amountKobo,
    status: 'SUCCESS',
    counterpartAccountNumber: destinationAccountNumber,
    destinationBankCode,
    createdAt: new Date().toISOString()
  });

  return {
    reference,
    message: 'Inter-bank transfer recorded successfully in simulation mode'
  };
}

function getTransactionStatus(reference, userId) {
  const db = getState();
  const transaction = db.transactions.find((t) => t.reference === reference && t.userId === userId);
  if (!transaction) {
    const err = new Error('Transaction not found');
    err.status = 404;
    throw err;
  }
  return transaction;
}

function getUserTransactions(userId) {
  const db = getState();
  return db.transactions
    .filter((t) => t.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

module.exports = {
  nameEnquiry,
  intraTransfer,
  interTransfer,
  getTransactionStatus,
  getUserTransactions
};
