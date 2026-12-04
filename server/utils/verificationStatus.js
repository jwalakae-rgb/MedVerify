
const VERIFICATION_STATUS = Object.freeze({
  NOT_VERIFIED: 'NOT_VERIFIED',
  PENDING: 'PENDING',
  UNDER_REVIEW: 'UNDER_REVIEW',
  NEEDS_MORE_INFO: 'NEEDS_MORE_INFO',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
});
// Reapplication after rejection creates a new verification request.
// The rejected request and its history remain unchanged.
const ALLOWED_TRANSITIONS = Object.freeze({
  PENDING: ['UNDER_REVIEW'],
  UNDER_REVIEW: [
    'NEEDS_MORE_INFO',
    'VERIFIED',
    'REJECTED',
  ],
  NEEDS_MORE_INFO: ['PENDING'],
  VERIFIED: ['EXPIRED'],
});

function canTransition(fromStatus, toStatus) {
  return ALLOWED_TRANSITIONS[fromStatus]?.includes(toStatus) ?? false;
}

module.exports = {
  VERIFICATION_STATUS,
  ALLOWED_TRANSITIONS,
  canTransition,
};
