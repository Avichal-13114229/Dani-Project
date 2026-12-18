// dani-backend/app.js

var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var cors = require('cors');
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');

// const express = require('express');
// const cors = require('cors');
// const app = express();

// // Allow requests specifically from your frontend origin
// app.use(cors({ origin: 'http://localhost:5173' }));



var app = express();
app.use(cors({ origin: 'http://localhost:5173' }));

// app.post('/companies/add_company', (req, res) => {
//   res.json({ message: 'Success' });
// });

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);

//this one is for companies route
var companiesRouter = require('./routes/companies');
app.use('/companies', companiesRouter);

//this one is for categories route
var categoriesRouter = require('./routes/categories');
app.use('/categories', categoriesRouter);

// this one is for sub-categories route
var subCategoriesRouter = require('./routes/subCategories');
app.use('/subCategories', subCategoriesRouter);

// this one is for products route
var productRouter = require('./routes/products');
app.use('/products', productRouter);

// this one is for bills route
var billsRouter = require('./routes/bills');
app.use('/bills', billsRouter);

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

module.exports = app;
