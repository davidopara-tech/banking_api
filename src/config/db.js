const state = {
  users: [],
  accounts: [],
  transactions: []
};

async function connect() {
  return true;
}

function getState() {
  return state;
}

module.exports = { connect, getState };
