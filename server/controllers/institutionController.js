const institutionRepository = require('../repositories/institutionRepository');

// Get active institutions
const getInstitutions = async (req, res) => {
  try {
    const { type } = req.query;

    const institutions = type
      ? await institutionRepository.findActiveInstitutionsByType(type)
      : await institutionRepository.findAllActiveInstitutions();

    return res.status(200).json({
      success: true,
      data: institutions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve institutions.',
    });
  }
};

module.exports = {
  getInstitutions,
};