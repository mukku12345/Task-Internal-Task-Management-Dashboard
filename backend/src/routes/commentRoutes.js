const express = require('express');
const router = express.Router();

const commentController = require('../controllers/commentController');
const validate = require('../middleware/validate');
const { commentIdValidator } = require('../validators/commentValidators');

router.delete('/:id', commentIdValidator, validate, commentController.deleteComment);

module.exports = router;
