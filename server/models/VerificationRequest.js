
const mongoose = require("mongoose");
const { VERIFICATION_STATUS } = require("../utils/verificationStatus");

// Metadata for uploaded documents.
// The actual files are stored separately.
const submittedDocumentSchema = new mongoose.Schema(
  {
    documentType: {
      type: String,
      enum: [
        "IDENTITY",
        "MEDICAL_DEGREE",
        "REGISTRATION_CERTIFICATE",
        "STUDENT_ID",
        "OTHER",
      ],
      default: "OTHER",
    },

    originalName: {
      type: String,
      required: true,
      trim: true,
    },

    storedName: {
      type: String,
      required: true,
      trim: true,
    },

    mimeType: {
      type: String,
      required: true,
      trim: true,
    },

    size: {
      type: Number,
      required: true,
      min: 0,
    },

    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const verificationRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    verificationType: {
      type: String,
      required: true,
      enum: ["DOCTOR", "MEDICAL_STUDENT"],
    },

    status: {
      type: String,
      enum: Object.values(VERIFICATION_STATUS),
      default: VERIFICATION_STATUS.PENDING,
      required: true,
    },

    personalDetails: {
      fullName: {
        type: String,
        required: true,
        trim: true,
      },
    },

    academicDetails: {
      collegeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Institution",
        required: true,
      },

      collegeNameSnapshot: {
        type: String,
        required: true,
        trim: true,
      },

      course: {
        type: String,
        required: true,
        trim: true,
      },

      graduationYear: {
        type: Number,
        min: 1900,
        max: 2100,
      },
    },

    
professionalDetails: {
  hospitalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Institution",
  },

  hospitalNameSnapshot: {
    type: String,
    trim: true,
  },

  registrationId: {
    type: String,
    required: true,
    trim: true,
  },

  registrationAuthority: {
    type: String,
    trim: true,
  },

  specialization: {
    type: String,
    trim: true,
  },
},

    contactDetails: {
      email: {
        type: String,
        trim: true,
        lowercase: true,
      },

      phone: {
        type: String,
        trim: true,
      },
    },

    submittedDocuments: {
      type: [submittedDocumentSchema],
      default: [],
    },

    reviewer: {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      reviewedAt: {
        type: Date,
      },
    },

    reviewerComment: {
      type: String,
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// Query performance indexes
verificationRequestSchema.index({
  status: 1,
  createdAt: -1,
});

verificationRequestSchema.index({
  verificationType: 1,
  "professionalDetails.registrationId": 1,
});

verificationRequestSchema.index({
  userId: 1,
  createdAt: -1,
});

module.exports = mongoose.model(
  "VerificationRequest",
  verificationRequestSchema
);
