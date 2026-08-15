const express = require('express');
const router = express.Router();

router.use('/tasks', require('./taskRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/comments', require('./commentRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));
router.use('/external', require('./externalRoutes'));

module.exports = router;
