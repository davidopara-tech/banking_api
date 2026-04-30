const { getUserTransactions } = require('../services/transfer.service');
const { toNaira } = require('../utils/money');

function history(req, res) {
  const transactions = getUserTransactions(req.user.id).map((t) => ({
    ...t,
    amount: toNaira(t.amountKobo)
  }));

  res.json({ transactions });
}

module.exports = { history };
