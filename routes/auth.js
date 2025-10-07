const express = require('express');
const router = express.Router();
const { google } = require('googleapis');
const { signAccessToken, signRefreshToken } = require('../utils/tokens');
const authController = require('../controllers/auth');
let constant = require('../utils/constants');
let { checkAuthentication, checkAuthorization} = require('../utils/checkAuth');

const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
);

// Local
router.post('/register', authController.RegisterLocal);
router.post('/login', authController.LoginLocal);

router.get('/google', (req, res) => {
    const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: ['profile', 'email'],
    });
    res.redirect(url);
});

router.get('/google/callback', async (req, res, next) => {
    const { code } = req.query;
    try {
        const { tokens } = await oauth2Client.getToken(code);
        const idToken = tokens.id_token;

        const ticket = await oauth2Client.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();

        const user = await authController.HandleGoogleLogin(payload);
        const accessToken = signAccessToken(user);
        const refreshToken = signRefreshToken(user);

        // redirect về frontend
        // res.redirect(`http://localhost:5173/auth/callback?token=${accessToken}`);
        res.json({
            user,
            accessToken,
            refreshToken,
        })
    } catch (err) {
        console.error(err);
        res.status(400).json({ error: 'Google login failed' });
    }
});

router.post('/refresh', checkAuthentication, authController.RefreshToken);

router.get('/me', checkAuthentication, authController.Me);


module.exports = router;