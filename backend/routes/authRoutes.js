//it is used to handle the authentication routes in the backend of the application. This file typically contains endpoints for user registration, login, logout, password reset, and other authentication-related functionalities.
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();


