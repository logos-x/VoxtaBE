let mongoose = require('mongoose');
let { slugify } = require('../utils/slugify')

let authorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 200,
    },
    slug: {
        type: String,
        unique: true,
        index: true,
    },
    bio: {
        type: String,
        default: '',
    },
    avatarUrl: {
        type: String,
        default: '',
    },
    isDeleted: {
        type: Boolean,
        default: false,
    }
}, {
    timestamps: true,
});

authorSchema.pre('validate', function (next) {
    if (!this.slug && this.name) this.slug = slugify(this.name);
    next();
});

authorSchema.index(
    { name: 'text', bio: 'text'},
    { name: 'author_text_idx'}
);

module.exports = mongoose.model('Author', authorSchema);