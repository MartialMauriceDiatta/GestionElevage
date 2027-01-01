module.exports = {
  preset: 'jest-expo',
  testPathIgnorePatterns: ['/node_modules/', '/android/'],
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/db/**/*.ts',
  ],
  coverageReporters: ['text', 'lcov'],
  coverageThreshold: {
    global: {
      lines: 80,
      statements: 80,
    },
  },
};
