
const test = require('node:test');
const assert = require('node:assert/strict');

const {
  VERIFICATION_STATUS,
  canTransition,
} = require('../utils/verificationStatus');

test('PENDING can move to UNDER_REVIEW', () => {
  assert.equal(
    canTransition(
      VERIFICATION_STATUS.PENDING,
      VERIFICATION_STATUS.UNDER_REVIEW
    ),
    true
  );
});

test('UNDER_REVIEW can move to VERIFIED', () => {
  assert.equal(
    canTransition(
      VERIFICATION_STATUS.UNDER_REVIEW,
      VERIFICATION_STATUS.VERIFIED
    ),
    true
  );
});

test('PENDING cannot move directly to VERIFIED', () => {
  assert.equal(
    canTransition(
      VERIFICATION_STATUS.PENDING,
      VERIFICATION_STATUS.VERIFIED
    ),
    false
  );
});

test('REJECTED cannot transition to PENDING', () => {
  assert.equal(
    canTransition(
      VERIFICATION_STATUS.REJECTED,
      VERIFICATION_STATUS.PENDING
    ),
    false
  );
});
