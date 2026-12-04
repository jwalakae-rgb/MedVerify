
const mongoose = require('mongoose');

const institutionSchema = new mongoose.Schema(
  {
    name: {
  type: String,
  required: true,
  trim: true,
  minlength: 2,
},
    type: {
      type: String,
      required: true,
      enum: [
        'COLLEGE',
        'UNIVERSITY',
        'HOSPITAL',
        'MEDICAL_COUNCIL',
        'OTHER',
      ],
    },
    location: {
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: 'India' },
    },
    identifiers: [
  {
    scheme: {
      type: String,
      trim: true,
      required: true,
    },
    value: {
      type: String,
      trim: true,
      required: true,
    },
  },
],
    aliases: [{ type: String, trim: true }],
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

institutionSchema.index({ name: 1, type: 1 });
institutionSchema.index({
  name: 'text',
  aliases: 'text',
});

module.exports = mongoose.model('Institution', institutionSchema);
