import React from 'react';
import { render, waitFor } from '@testing-library/react-native';

// Mock the services/api module so the Incidents screen's useEffect doesn't blow up
jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn().mockResolvedValue({ data: [], headers: { 'x-total-count': '0' } }),
  },
}));

import { Navigation } from '../navigation';

describe('Navigation', () => {
  it('renders the initial Incidents route without crashing', async () => {
    const { getByText } = render(<Navigation />);
    // Incidents screen renders the "Bem-vindo" title immediately
    await waitFor(() => {
      expect(getByText('Bem-vindo')).toBeTruthy();
    });
  });
});
