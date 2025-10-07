var express = require('express');
var router = express.Router();
let userController = require('../controllers/users');
let {CreateSuccessRes, CreateErrorRes} = require('../utils/ResHandler');
let constant = require('../utils/Constants');
let { checkAuthentication, checkAuthorization } = require('../utils/checkAuth');

/* GET users listing. */
router.get('/', checkAuthentication, checkAuthorization(constant.MOD_PERMISSION),
    async (req, res, next) => {
    try {
        let users = await userController.GetAllUser();
        CreateSuccessRes(res, 200, users);
    } catch (error) {
        next(error);
    }
});

router.get('/:id', checkAuthentication,
    async (req, res, next) => {
    try {
        let userId = req.params.id;
        let currentUser = await userController.GetUserById(userId);
        if (currentUser.role === constant.MOD_PERMISSION || currentUser.id === req.params.id) {
            let user = await userController.GetUserById(req.params.id);
            CreateSuccessRes(res, 200, user);
        } else {
            CreateErrorRes(res, 403, "User not found");
        }
    } catch (error) {
        next(error);
    }
});

router.post('/', checkAuthentication, checkAuthorization(constant.ADMMIN_PERMISSION),
    async (req, res, next) => {
    try {
        let body = req.body;
        let newUser = await userController.CreateLocalUser(
            body.username,
            body.password,
            body.email,
            body.role);
        CreateSuccessRes(res, 200, newUser);
    } catch (error) {
        next(error);
    }
});

router.put('/:id', checkAuthentication, checkAuthorization(constant.ADMMIN_PERMISSION),
    async (req, res, next) => {
    try {
        let updateUser = await userController.UpdateUser(req.params.id, req.body);
        CreateSuccessRes(res, 200, updateUser);
    } catch (err) {
        next(err);
    }
});

router.delete('/:id', checkAuthentication, checkAuthorization(constant.ADMMIN_PERMISSION),
    async (req, res, next) => {
    try {
        let deleteUser = await userController.DeleteUser(req.params.id);
        CreateSuccessRes(res, 200, deleteUser);
    } catch (err) {
        next(err);
    }
});

module.exports = router;
