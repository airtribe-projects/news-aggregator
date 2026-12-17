const usersModel = require('../models/usersModel');
const { hashPassword } = require('../utils/hashPassword');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (user) => {
  let user_obj = {...user};

  let plain_password = user_obj.password;

  if(!plain_password || plain_password.length < 8) {
    throw('Password is required and must be at least 8 characters long');
  }

  let data = {
    name: user_obj.name,
    email: user_obj.email,
    password: await hashPassword(plain_password),
    preferences: user_obj.preferences || []
  }

  const createdUser = await usersModel.create(data);
  return {
    _id: createdUser._id,
    name: createdUser.name,
    email: createdUser.email
  };
}

exports.login = async (email, password) => {
  const user = await usersModel.findOne({ email : email });

  if(!user){
    throw('Invalid Email or Password');
  }

  const compare = await bcrypt.compare(password, user.password);

  if(!compare){
    throw("Invalid Email or Password");
  }

  const token = jwt.sign({ user_id : user._id }, process.env.SECRET_KEY, { expiresIn : '24h' })

  return token;
}

exports.getPreferences = (user) => {
  return user.preferences;
}

exports.updatePreferences = async (user_id, preferences) => {
  return await usersModel.updateOne(
    { _id : user_id },
    {
      $set : {
        preferences : preferences
      }
    }
  )
}
