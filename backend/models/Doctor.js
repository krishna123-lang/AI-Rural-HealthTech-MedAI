const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true },
    hospital: { type: mongoose.Schema.Types.ObjectId, ref: 'Hospital' },
    hospitalName: { type: String },
    specialization: { type: String, required: true },
    available: { type: Boolean, default: true },
    currentPatients: { type: Number, default: 0 },
    maxPatients: { type: Number, default: 5 },
    phone: { type: String },
    experience: { type: Number, default: 5 },
    rating: { type: Number, default: 4.5 }
}, { timestamps: true });

module.exports = mongoose.model('Doctor', doctorSchema);
