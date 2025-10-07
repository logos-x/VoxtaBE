let mongoose = require('mongoose');
let bcrypt = require('bcrypt');

const PROVIDERS = ['local', 'google'];

let userSchema = new mongoose.Schema({
    provider: {
        type: String,
        enum: PROVIDERS,
        required: true,
        default: 'local',
        index: true
    },
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    username: {
        type: String,
        trim: true,
    },
    password: {
        type: String,
        select: true,
    },
    googleId: {
        type: String,
        default: null,
        index: true,
    },
    role: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Role',
        required: true,
    },

    emailVerified: {
        type: Boolean,
        default: false,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },


    resetPasswordToken: {
        type: String,
        default: null,
        select: false,
    },
    resetPasswordExpires: {
        type: Date,
        default: null,
        select: false,
    },

    lastLoginAt: {
        type: Date,
        default: null,
    },
    tokenVersion: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

userSchema.path('username').validate(function (v) {
    if (this.provider === 'local') return !!v && v.length >= 3;
    return true;
}, 'Username is required and must be at least 3 characters.');
userSchema.path('password').validate(function (v) {
    if (this.provider === 'local' && this.isNew) {
        return !!v && v.length >= 6;
    }
    return true;
}, 'Password is required.');

userSchema.pre('save', async function (next) {
    if (this.provider !== 'local') return next();
    if (!this.isModified('password')) return next();
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

module.exports = mongoose.model('User', userSchema);