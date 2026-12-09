const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const registerUser = async (req, res ) =>{
    try{
        const {name, email, password, role} = req.body;
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message: "User already exists with this email"});
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: role || 'CONTRIBUTOR'
        });
        res.status(201).json({
            message: 'user registered succesfully',
            user: {id: user._id, name: user.name, email: user.email, role:user.role}
        });
    } catch (error){
        res.status(500).json({ message: error.message});
    }
};

const loginUser = async (req, res) => {
    try{
        const {email, password} = req.body;
        const user = await User.findOne({email}).select('+password');
        if(!user){
            return res.status(401).json({message: 'Invalid email or password'});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(401).json({message: 'invalid email or password'});
        }
        const token = jwt.sign(
            { id: user._id, role: user.role},
            process.env.JWT_SECRET,
            {expiresIn: '1d'}
        );
        res.json({
            token,
            user: {id: user._id, name: user.name, email: user.email, role: user.role}  
        });
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

module.exports = { registerUser, loginUser};