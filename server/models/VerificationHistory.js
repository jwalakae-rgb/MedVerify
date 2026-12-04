
const mongoose = require("mongoose");

const verificationHistorySchema = new mongoose.Schema(
  {
    verificationRequestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "VerificationRequest",
      required: true,
      index: true,
    },

    actorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    action: {
      type: String,
      enum: [
        "SUBMITTED",
        "STARTED_REVIEW",
        "REQUESTED_MORE_INFO",
        "APPROVED",
        "REJECTED",
        "RESUBMITTED",
      ],
      required: true,
    },

    previousStatus: {
      type: String,
      default: null,
    },

    newStatus: {
      type: String,
      default: null,
    },

    reason: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
  },
  {
    timestamps: {
      createdAt: true,
      updatedAt: false,
    },
  }
);

verificationHistorySchema.index({
  verificationRequestId: 1,
  createdAt: -1,
});

module.exports = mongoose.model(
  "VerificationHistory",
  verificationHistorySchema
);
