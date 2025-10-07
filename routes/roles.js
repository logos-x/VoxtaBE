var express = require('express');
var router = express.Router();
let roleController = require('../controllers/roles');
let {CreateSuccessRes} = require('../utils/ResHandler');
let { checkAuthentication, checkAuthorization} = require('../utils/checkAuth');
let constant = require('../utils/constants');

router.get('/', checkAuthentication, checkAuthorization(constant.MOD_PERMISSION),
    async (req, res, next) => {
    let roles = await roleController.GetAllRole();
    CreateSuccessRes(res, 200, roles);
});

router.get('/:id', checkAuthentication, checkAuthorization(constant.MOD_PERMISSION),
    async (req, res, next) => {
    try {
        let role = await roleController.GetRoleById(req.params.id);
        CreateSuccessRes(res, 200, role);
    } catch (error) {
        next(error);
    }
});

router.post('/', checkAuthentication, checkAuthorization(constant.ADMMIN_PERMISSION),
    async (req, res, next) => {
    try {
        let newRole = await roleController.CreateRole(req.body.name);
        CreateSuccessRes(res, 200, newRole);
    } catch (error) {
        next(error);
    }
});

router.put('/:id', checkAuthentication, checkAuthorization(constant.ADMMIN_PERMISSION),
    async (req, res, next) => {
    try {
        let updateRole = await roleController.UpdateRole(req.params.id, req.body);
        CreateSuccessRes(res, 200, updateRole);
    } catch (error) {
        next(error);
    }
});

router.delete('/:id', checkAuthentication, checkAuthorization(constant.ADMMIN_PERMISSION),
    async (req, res, next) => {
    try {
        let deleteRole = await roleController.DeleteRole(req.params.id);
        CreateSuccessRes(res, 200, deleteRole);
    } catch (error) {
        next(error);
    }
});

module.exports = router;