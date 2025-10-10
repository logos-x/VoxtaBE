var express = require('express');
var router = express.Router();
let authController = require('../controllers/authors');
let { CreateSuccessRes } = require('../utils/ResHandler');
let { checkAuthentication, checkAuthorization } = require('../utils/checkAuth');
let constant = require('../utils/constants');

router.get('/', async (req, res) => {
   let authors = await authController.GetAllAuthors();
   CreateSuccessRes(res, 200, authors);
});

router.post('/', async (req, res, next) => {
    try {
        let { name, bio } = req.body;
        let newAuthor = await authController.NewAuthor(name, bio);
        CreateSuccessRes(res, 200, newAuthor);
    } catch (error) {
        next(error);
    }
})



module.exports = router;