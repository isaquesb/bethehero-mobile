import api from '../services/api';

describe('services/api', () => {
  it('creates an axios instance with baseURL from expo-constants extra', () => {
    // The mocked expo-constants in setup.ts returns 'http://test.example/api'
    expect(api.defaults.baseURL).toBe('http://test.example/api');
  });

  it('exposes a get method (axios instance)', () => {
    expect(typeof api.get).toBe('function');
  });
});
