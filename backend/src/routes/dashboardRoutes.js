const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');
const validate = require('../middleware/validate');
const { dashboardValidator } = require('../validators/dashboardValidators');

router.get('/', dashboardValidator, validate, dashboardController.getDashboard);

module.exports = router;
