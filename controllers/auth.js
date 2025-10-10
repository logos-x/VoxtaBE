const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { OAuth2Client } = require('google-auth-library');
const User = require('../schemas/user');
const Role = require('../schemas/role');
const userController = require('../controllers/users');
const roleController = require('../controllers/roles');
require('dotenv').config();
const { signAccessToken, signRefreshToken } = require('../utils/tokens');
const { setRefreshTokenCookie } = require('../utils/cookies');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

module.exports = {
    RegisterLocal: async (req, res) => {
        try {
            const { username, email, password } = req.body;
            if (!username || !email || !password) {
                return res.status(400).json({
                    error: 'Missing required field',
                });
            }

            const existed = await userController.isExistingEmail(email);
            if (existed) {
                if (existed.provider === 'google') {
                    return res.status(409).json({
                        error: 'Email has been used by a Google account. Please sign in with Google.',
                    });
                }
                return res.status(409).json({
                    error: 'Email already exists',
                });
            }

            const existedUsername = await userController.isExistingUsername(username);
            if (existedUsername) {
                return res.status(409).json({
                    error: 'Username already exists',
                })
            }
            const GetRole = await roleController.GetRoleByName("USER");
            const user = await User.create({
                provider: 'local',
                username,
                email,
                password,
                role: GetRole._id,
                emailVerified: false
            });

            const accessToken = signAccessToken(user);
            const refreshToken = signRefreshToken(user);
            return res.status(201).json({
                user,
                accessToken,
                refreshToken,
            })
        } catch (error) {
            return res.status(500).json({
                error: error.message,
            })
        }
    },

    LoginLocal: async (req, res) => {
        try {
            const { emailOrUsername, password } = req.body;
            if (!emailOrUsername || !password) {
                return res.status(400).json({
                    error: 'Missing credentials',
                });
            }

            const query = emailOrUsername.includes('@')
                            ? { email: emailOrUsername }
                            : { provider: 'local', username: emailOrUsername };

            const user = await User.findOne(query).select('+password').populate('role');
            if (!user || user.provider !== 'local') {
                return res.status(400).json({
                    error: 'Invalid credentials',
                });
            }

            const valid = await bcrypt.compare(password, user.password);
            if (!valid)
                return res.status(401).json({
                    error: 'Invalid credentials',
                });
            if (!user.isActive || user.isDeleted)
                return res.status(403).json({
                    error: 'Account is disabled.'
                });
            user.lastLoginAt = new Date();
            await user.save();

            const accessToken = signAccessToken(user);
            const refreshToken = signRefreshToken(user);
            return res.json({
                user,
                accessToken,
                refreshToken,
            });
        }  catch (error) {
            return res.status(500).json({
                error: error.message,
            });
        }
    },

    HandleGoogleLogin: async (payload) => {
        const sub = payload.sub;
        const email = payload.email;
        const emailVerified = payload.email_verified || false;

        let user = await User.findOne({ googleId: sub });

        if (!user) {
            user = await User.findOne({ email: email });
            if (user) {
                user.googleId = sub;
                user.emailVerified = emailVerified;
                await user.save();
            } else {
                // const defaultRole = await Role.findOne({ name: 'User' });
                const GetRole = await roleController.GetRoleByName("USER");
                user = await User.create({
                    provider: 'google',
                    email,
                    googleId: sub,
                    role: GetRole._id,
                    emailVerified,
                });
            }
        }

        user.lastLoginAt = new Date();
        await user.save();
        return user;
    },

    RefreshToken: async (req, res) => {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(401).json({
                    error: 'Missing refresh token',
                });
            }
            let payload;
            try {
                payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
            } catch {
                return res.status(401).json({
                    error: 'Invalid refresh token',
                });
            }

            const user = await userController.GetUserById(payload.sub);
            if (!user) {
                return res.status(401).json({
                    error: 'User not found',
                });
            }

            const newAccessToken = signAccessToken(user);
            const newRefreshToken = signRefreshToken(user);
            return res.json({
                accessToken: newAccessToken,
                refreshToken: newRefreshToken,
            });
        } catch (error) {
            return res.status(500).json({
                error: error.message,
            })
        }
    },

    Me: async (req, res) => {
        try {
            const authHeader = req.headers.authorization;
            if (!authHeader) {
                return res.status(401).json({
                    error: 'Missing Authorization header',
                });
            }

            if (authHeader.startsWith('Bearer')) {
                let token = authHeader.split(' ')[1];
                const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
                const user = await userController.GetUserById(decoded.sub);
                if (!user) {
                    return res.status(401).json({
                        error: 'User not found',
                    });
                }
                return res.json({
                    user
                });
            }

        } catch (error) {
            return res.status(401).json({
                error: 'Invalid token',
            })
        }
    }
}

