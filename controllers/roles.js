var roleSchema = require('../schemas/role');

module.exports = {
    GetAllRole: async () => {
        return await roleSchema.find({});
    },
    GetRoleById: async (id) => {
        return await roleSchema.findById(id);
    },
    GetRoleByName: async (name) => {
        return await roleSchema.findOne({
            name: name
        });
    },
    CreateRole: async (data) => {
        let newRole = new roleSchema({
            name: data
        });
        return await newRole.save();
    },
    UpdateRole: async (id, name) => {
        let role = await roleSchema.findById(id);
        if (role) {
            role.name = name;
            return await role.save();
        } else {
            throw new Error("No such role");
        }
    },
    DeleteRole: async (id) => {
        let role = await roleSchema.findById(id);
        if (role) {
            role.isDeleted = true;
            return await role.save();
        } else {
            throw new Error("No such role");
        }
    }
}