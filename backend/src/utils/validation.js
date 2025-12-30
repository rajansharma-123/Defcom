const validator = require('validator');

const registerValidation = (data) => {
  const errors = [];

  if (!data.name || data.name.trim().length < 2) {
    errors.push({ message: 'Name must be at least 2 characters long' });
  }

  if (!data.phone || !validator.isMobilePhone(data.phone, 'en-IN')) {
    errors.push({ message: 'Valid Indian phone number is required' });
  }

  if (!data.password || data.password.length < 6) {
    errors.push({ message: 'Password must be at least 6 characters long' });
  }

  return {
    error: errors.length > 0 ? { details: errors } : null
  };
};

const loginValidation = (data) => {
  const errors = [];

  if (!data.phone) {
    errors.push({ message: 'Phone number is required' });
  }

  if (!data.password) {
    errors.push({ message: 'Password is required' });
  }

  return {
    error: errors.length > 0 ? { details: errors } : null
  };
};

module.exports = {
  registerValidation,
  loginValidation
};

