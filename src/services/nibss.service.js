const axios = require('axios');

function isValidBvn(value) {
  return /^\d{11}$/.test(String(value || ''));
}

function isValidNin(value) {
  return /^\d{11}$/.test(String(value || ''));
}

async function verifyBvn(bvn) {
  if (!isValidBvn(bvn)) {
    const err = new Error('BVN must be exactly 11 digits');
    err.status = 400;
    throw err;
  }

  if ((process.env.NIBSS_MODE || 'mock') === 'mock') {
    return {
      verified: true,
      provider: 'mock',
      type: 'BVN',
      number: bvn,
      fullName: 'Test Customer'
    };
  }

  const baseUrl = process.env.NIBSS_BASE_URL;
  const apiKey = process.env.NIBSS_API_KEY;

  const response = await axios.post(
    `${baseUrl}/api/bvn-verification`,
    { bvn, consent: true },
    { headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey } }
  );

  const data = response.data;
  return {
    verified: data?.status === 'success',
    provider: 'nibss',
    raw: data
  };
}

async function verifyNin(nin) {
  if (!isValidNin(nin)) {
    const err = new Error('NIN must be exactly 11 digits');
    err.status = 400;
    throw err;
  }

  if ((process.env.NIBSS_MODE || 'mock') === 'mock') {
    return {
      verified: true,
      provider: 'mock',
      type: 'NIN',
      number: nin,
      fullName: 'Test Customer'
    };
  }

  const baseUrl = process.env.NIBSS_BASE_URL;
  const apiKey = process.env.NIBSS_API_KEY;

  const response = await axios.post(
    `${baseUrl}/api/nin-verification`,
    { nin, consent: true },
    { headers: { 'Content-Type': 'application/json', 'x-api-key': apiKey } }
  );

  const data = response.data;
  return {
    verified: data?.status === 'success',
    provider: 'nibss',
    raw: data
  };
}

module.exports = { verifyBvn, verifyNin };
