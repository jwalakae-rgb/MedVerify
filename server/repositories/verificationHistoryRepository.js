
const VerificationHistory = require("../models/VerificationHistory");

const createHistoryRecord = async (historyData) => {
  return VerificationHistory.create(historyData);
};

const findHistoryByVerificationId = async (verificationRequestId) => {
  return VerificationHistory.find({ verificationRequestId })
    .populate("actorUserId", "fullName email role")
    .sort({ createdAt: -1 });
};

module.exports = {
  createHistoryRecord,
  findHistoryByVerificationId,
};
