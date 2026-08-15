const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const pagination = require('../middleware/pagination');
const validate = require('../middleware/validate');
const {
  createUserValidator,
  updateUserValidator,
  userIdValidator,
  listUsersValidator,
} = require('../validators/userValidators');

router.get('/', listUsersValidator, validate, pagination, userController.listUsers);
router.get('/:id', userIdValidator, validate, userController.getUser);
router.post('/', createUserValidator, validate, userController.createUser);
router.put('/:id', updateUserValidator, validate, userController.updateUser);
router.delete('/:id', userIdValidator, validate, userController.deleteUser);

module.exports = router;
