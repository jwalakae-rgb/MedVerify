const Institution = require('../models/Institution');

// Find an active institution by ID
const findActiveInstitutionById = async (institutionId) => {
  return Institution.findOne({
    _id: institutionId,
    isActive: true,
  });
};

// Find active institutions by type
const findActiveInstitutionsByType = async (type) => {
  return Institution.find({
    type,
    isActive: true,
  }).sort({ name: 1 });
};

// Find all active institutions
const findAllActiveInstitutions = async () => {
  return Institution.find({
    isActive: true,
  }).sort({ name: 1 });
};

module.exports = {
  findActiveInstitutionById,
  findActiveInstitutionsByType,
  findAllActiveInstitutions,
};