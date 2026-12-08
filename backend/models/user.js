'use strict';
const {Schema,model} = require('mongoose');

const userSchema = new Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['CONTRIBUTOR', 'REVIEWER'], default: 'CONTRIBUTOR', required: true },
    createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = model('User', userSchema);