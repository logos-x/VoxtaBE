var userSchema = require('../schemas/user');
var roleController = require('../controllers/roles');
let bcrypt = require('bcrypt');

module.exports = {
    GetAllUser: async () => {
        return await userSchema.find().populate('role');
    },
    GetUserById: async (id) => {
        return await userSchema.findById(id).populate('role');
    },
    GetUserByEmail: async (email) => {
        return await userSchema.findOne({ email: email }).populate('role');
    },
    GetUserByToken: async (token) => {
        return await userSchema.findOne({
            resetPasswordToken: token
        }).populate('role');
    },
    isExistingEmail: async (email) => {
        return await userSchema.findOne({
            email: email
        })
    },
    isExistingUsername: async (username) => {
        return await userSchema.findOne({
            provider: 'local',
            username: username
        })
    },
    CreateLocalUser: async (username, password, email, role) => {
        let GetRole = await roleController.GetRoleByName(role);
        if (GetRole) {
            newUser = new userSchema({
                username: username,
                password: password,
                email: email,
                role: GetRole._id
            });
            return await newUser.save();
        } else {
            throw new Error("This Role doesn't exist");
        }
    },
    UpdateUser: async (id, body) => {
        let allowFields = ['username', 'password', 'email'];
        let user = await userSchem.findById(id);
        if (user) {
            for (const key of Object.keys(body)) {
                if (allowFields.includes(key)) {
                    user[key] = body[key];
                }
            }
            return await user.save();
        } else {
            throw new Error("This User does not exist");
        }
    },
    DeleteUser: async (id) => {
        let user = await userSchema.findById(id);
        if (user) {
            user.isDeleted = true;
            return await user.save();
        } else {
            throw new Error("This User does not exist");
        }
    },
}