const mongoose = require('mongoose');
const { Schema, model } = mongoose;

const ZoneSchema = new Schema(
    {
        name: { type: String, required: true },
        type: { type: String, enum: ['muster_point', 'danger_zone'], required: true },
        center: {
            type: { type: String, enum: ['Point'], default: 'Point' },
            coordinates: { type: [Number], required: true } // [longitude, latitude]
        },
        radiusMeters: { type: Number, required: true, min: 1 },
        createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    },
    { timestamps: true }
);
ZoneSchema.index({ center: '2dsphere' });

module.exports = model('Zone', ZoneSchema);
