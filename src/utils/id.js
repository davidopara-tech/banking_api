const { nanoid } = require('nanoid');

function generateAccountNumber() {
  const seed = nanoid().replace(/[^0-9]/g, '');
  return (seed + '0000000000').slice(0, 10);
}

function generateRef(prefix = 'TXN') {
  return `${prefix}-${Date.now()}-${nanoid(8)}`;
}

module.exports = { generateAccountNumber, generateRef };
