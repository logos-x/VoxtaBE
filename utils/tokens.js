const jwt = require("jsonwebtoken");
const { v4: uuidv4} = require('uuid');
require('dotenv').config();

const cfg = {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessExp: process.env.ACCESS_TOKEN_EXPIRES,
    refreshExp: process.env.REFRESH_TOKEN_EXPIRES,
    issuer: process.env.TOKEN_ISSUER
};

function signAccessToken(user, opts = {}) {
    const payLoad = {
        sub: String(user._id),
        role: user.role,
        provider: user.provider,
        type: 'access',
    };
    return jwt.sign(payLoad, cfg.accessSecret, {
        expiresIn: opts.expiresIn || cfg.accessExp,
        issuer: cfg.issuer,
        audience: 'access',
    });
}

function signRefreshToken(user, opts = {}) {
    const payLoad = {
        sub: String(user._id),
        tv: user.tokenVersion || 0,
        type: 'refresh',
        jti: uuidv4(),
    };
    return jwt.sign(payLoad, cfg.refreshSecret, {
        expiresIn: opts.expiresIn || cfg.accessExp,
        issuer: cfg.issuer,
        audience: 'refresh',
    });
}

function verifyAccessToken(token) {
    return jwt.verify(token, cfg.accessSecret, {
        issuer: cfg.issuer,
        audience: 'access',
    });
}

function verifyRefreshToken(token) {
    return jwt.verify(token, cfg.refreshSecret, {
        issuer: cfg.issuer,
        audience: 'refresh',
    })
}

module.exports = {
    signAccessToken,
    signRefreshToken,
    verifyAccessToken,
    verifyRefreshToken,
};
