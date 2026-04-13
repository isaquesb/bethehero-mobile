// Mock expo-constants so api.ts resolves a fake apiUrl
jest.mock('expo-constants', () => ({
  __esModule: true,
  default: {
    expoConfig: {
      extra: {
        apiUrl: 'http://test.example/api',
      },
    },
    statusBarHeight: 44,
  },
}));

// Mock @expo/vector-icons (not needed in tests; causes issues with native font loading)
jest.mock('@expo/vector-icons', () => ({
  Feather: () => null,
}));

// Mock expo-mail-composer (we assert calls to composeAsync)
jest.mock('expo-mail-composer', () => ({
  __esModule: true,
  composeAsync: jest.fn().mockResolvedValue({ status: 'sent' }),
}));
