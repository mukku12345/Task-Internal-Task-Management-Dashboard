const express = require('express');
const router = express.Router();

const externalController = require('../controllers/externalController');

router.get('/users', externalController.listExternalUsers);

module.exports = router;
