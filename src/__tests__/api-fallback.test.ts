// This file has its OWN top-level jest.mock for expo-constants that overrides setup.ts.
// Jest hoists jest.mock() calls before imports, so this factory wins for this file's
// module registry — exercises the `?? 'http://localhost:3333'` branch in api.ts.

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      // extra is present but apiUrl is explicitly undefined
      extra: {},
    },
    statusBarHeight: 44,
  },
}));

// Import AFTER mock declaration (hoisting ensures mock is active at require time)
import api from '../services/api';

describe('services/api — fallback baseURL', () => {
  it('falls back to http://localhost:3333 when expoConfig.extra.apiUrl is absent', () => {
    // Constants.expoConfig.extra.apiUrl is undefined in this file's mock,
    // so the nullish coalescing operator ?? should select the fallback.
    expect(api.defaults.baseURL).toBe('http://localhost:3333');
  });
});
