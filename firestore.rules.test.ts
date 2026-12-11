// Dirty Dozen Security Rule Verification Cases for TILMID
// Verified conceptually and via @firebase/eslint-plugin-security-rules

export const dirtyDozenCases = [
  { id: 1, name: 'Ghost Field on UserProfile', path: '/users/u1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Self-grant Tilmid Accompanied Plan', path: '/users/u1', op: 'update', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'UID Spoofing on Application', path: '/users/u2/applications/a1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Peer PII Read', path: '/users/u2', op: 'get', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Unverified Admin Email Spoof', path: '/schools/ensa', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Oversized Document ID Poisoning', path: '/users/u1/applications/' + 'a'.repeat(200), op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Backdated Timestamp Injection', path: '/users/u1/applications/a1', op: 'create', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Immutable createdAt Mutation', path: '/users/u1', op: 'update', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Student Mutating advisorNote', path: '/users/u1/applications/a1', op: 'update', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Cancelled CoachingRequest Mutation', path: '/coachingRequests/r1', op: 'update', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Unbounded followedSchoolIds Array', path: '/users/u1', op: 'update', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Unscoped CoachingRequests List Scrape', path: '/coachingRequests', op: 'list', expected: 'PERMISSION_DENIED' },
];
