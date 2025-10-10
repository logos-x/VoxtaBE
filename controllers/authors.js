var authorSchema = require('../schemas/author');

module.exports = {
    GetAllAuthors: async () => {
        return await authorSchema.find({});
    },
    GetAuthorById: async (id) => {
        return await authorSchema.findById(id);
    },
    GetAuthorBySlug: async (slug) => {
        return await authorSchema.findOne({ slug });
    },
    NewAuthor: async (name, bio) => {
        let newAuthor = new authorSchema({
            name: name,
            bio: bio
        })
        return await newAuthor.save();
    },
    UpdateAuthor: async (id, name, bio) => {
        let author = await authorSchema.findById(id);
        if (author) {
            author.name = name;
            author.bio = bio;
            return await author.save();
        } else {
            throw new Error('Not Found');
        }
    },
    DeleteAuthor: async (id) => {
        let author = await authorSchema.findById(id);
        if (author) {
            author.isDeleted = true;
            return await author.save();
        } else {
            throw new Error('Not Found');
        }
    }
}