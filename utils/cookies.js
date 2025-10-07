function setRefreshTokenCookie(res, token) {
    const isProd = process.env.NODE_ENV === 'production';
    res.cookie('refresh_token', token, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? 'strict' : 'lax',
        path: '/auth/refresh',
    });
}
function clearRefreshTokenCookie(res) {
    res.clearCookie('refresh_token', { path: '/auth/refresh' });
}
module.exports = { setRefreshTokenCookie, clearRefreshTokenCookie };