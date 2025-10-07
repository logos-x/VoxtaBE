let jwt = require("jsonwebtoken");
const {signAccessToken} = require("./tokens");
let userController = require("../controllers/users");
require('dotenv').config();

module.exports = {
    checkAuthentication: async (req, res, next) => {
        if (!req.headers || !req.headers.authorization) {
            throw new Error("You are not logged in");
        }

        let authorization = req.headers.authorization;
        if (authorization.startsWith('Bearer')) {
            let token = authorization.split(' ')[1];
            let result = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
            if (result) {
                let id = result.sub;
                let user = await userController.GetUserById(id);
                req.user = user;
                next();
            }
        } else {
            throw new Error("You are not logged in");
        }
    },

    checkAuthorization: (requiredRole) => {
        return function (req, res, next) {
            let role = req.user.role.name;
            if (requiredRole.indexOf(role)) {
                next();
            } else {
                throw new Error("You do not have a permission");
            }
        }
    }
}