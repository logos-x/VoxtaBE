module.exports = {
    CreateSuccessRes: function (res, statusCode, data) {
        return res.status(statusCode).send({
            success: true,
            data: data
        });
    },

    CreateErrorRes: function (res, statusCode, err) {
        return res.status(statusCode).send({
            success: false,
            message: err.message
        })
    }
}