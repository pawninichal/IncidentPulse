const mongoose = require('mongoose');
const { AppError } = require('./errorHandler');

function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ID format for parameter "${paramName}"`, 400));
    }
    return next();
  };
}

module.exports = validateObjectId;

