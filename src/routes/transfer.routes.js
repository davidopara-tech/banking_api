const router = require('express').Router();
const auth = require('../middlewares/auth.middleware');
const {
  nameEnquiryValidators,
  intraValidators,
  interValidators,
  enquiry,
  intra,
  inter,
  status
} = require('../controllers/transfer.controller');

router.post('/name-enquiry', auth, nameEnquiryValidators, enquiry);
router.post('/intra-bank', auth, intraValidators, intra);
router.post('/inter-bank', auth, interValidators, inter);
router.get('/status/:reference', auth, status);

module.exports = router;
