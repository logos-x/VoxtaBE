var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
const dotenv = require('dotenv');
const {default: mongoose} = require('mongoose')
var {CreateErrorRes} = require('./utils/ResHandler')

var indexRouter = require('./routes/index');
var rolesRouter = require('./routes/roles');
var usersRouter = require('./routes/users');
var authRouter = require('./routes/auth');
var authorRouter = require('./routes/authors');

dotenv.config();
var app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/roles', rolesRouter);
app.use('/auth', authRouter);
app.use('/authors', authorRouter);

mongoose.connect(process.env.MONGODB_URI);
mongoose.connection.on('connected', () => {
    console.log('MongoDB Connected!');
});

// app.use(function (req, res, next) {
//     next(createError(404));
// });

app.use(function (err, req, res, next) {
    res.locals.message = err.message;
    res.locals.error = req.app.get('env') === 'development' ? err : {};

    CreateErrorRes(res, err.status || 500, err);
});

module.exports = app;
