module.exports = {
  preset: 'jest-expo',
  setupFiles: [
    'react-native-gesture-handler/jestSetup',
    './src/__tests__/setup.ts',
  ],
  testMatch: [
    '<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}',
    '<rootDir>/src/**/*.test.{ts,tsx}',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/__tests__/**',
    '!src/**/*.test.{ts,tsx}',
    '!src/types/**',
    '!src/**/styles.ts',
  ],
  coverageThreshold: {
    global: {
      lines: 90,
      statements: 90,
      functions: 90,
      branches: 80,
    },
  },
  coverageReporters: ['text', 'text-summary', 'html', 'lcov'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  moduleNameMapper: {
    // Prevent expo's stream polyfill from replacing Node's native ReadableStream.
    // Axios 1.x fetch adapter tests ReadableStream.cancel() at module load time;
    // expo/virtual/streams installs a polyfill with stricter cancel semantics that
    // crashes on Node 24. An empty module is safe because the streams polyfill is
    // only needed in browser/Hermes environments, not Jest's Node environment.
    '^expo/virtual/streams$': '<rootDir>/src/__tests__/__mocks__/empty.js',
  },
  transformIgnorePatterns: [
    'node_modules/(?!(.pnpm|react-native|@react-native|@react-native-community|@react-native-masked-view|expo|@expo|@expo-google-fonts|react-navigation|@react-navigation|@sentry/react-native|native-base))',
  ],
};
