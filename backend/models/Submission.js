'use strict';
const { Schema, model } = require('mongoose');

const submissionSchema = new Schema({
    contributorId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    status: { type: String, enum: ['PENDING', 'APPROVED', 'REJECTED'], default: 'PENDING', required: true },
    resubmissionCount: { type: Number, default: 0, min: 0, max: 2 },
    reviewerRemarks: { type: String, trim: true, default: '' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

module.exports = model('Submission', submissionSchema);