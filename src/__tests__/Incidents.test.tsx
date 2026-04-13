import React from 'react';
import { FlatList } from 'react-native';
import { render, waitFor, fireEvent, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { Incidents } from '../screens/Incidents';
import api from '../services/api';
import { Incident } from '../types/api';
import { RootStackParamList } from '../types/navigation';

jest.mock('../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

const mockedApi = api as jest.Mocked<typeof api>;

const Stack = createStackNavigator<RootStackParamList>();

function renderIncidents() {
  return render(
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Incidents" component={Incidents} />
        <Stack.Screen name="Detail" component={() => null as any} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const makeIncident = (overrides: Partial<Incident> = {}): Incident => ({
  id: 1,
  title: 'Caso teste',
  description: 'Descricao do caso teste',
  value: '150.00',
  created_at: '2020-03-25T00:00:00.000Z',
  ong: {
    id: 'abc12345',
    name: 'ONG Teste',
    cellphone: '11999998888',
    email: 'ong@teste.com',
    city: 'Sao Paulo',
    uf: 'SP',
    created_at: '2020-03-25T00:00:00.000Z',
  },
  ...overrides,
});

describe('Incidents screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders header title and description', async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: [],
      headers: { 'x-total-count': '0' },
    } as any);
    const { getByText } = renderIncidents();
    await waitFor(() => {
      expect(getByText('Bem-vindo')).toBeTruthy();
    });
    expect(getByText('Escolha um dos casos abaixo e salve o dia:')).toBeTruthy();
  });

  it('loads incidents and displays list data (REQ-MOB-01)', async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: [makeIncident()],
      headers: { 'x-total-count': '1' },
    } as any);
    const { getByText } = renderIncidents();

    await waitFor(() => {
      expect(getByText('ONG Teste')).toBeTruthy();
    });
    expect(getByText('Caso teste')).toBeTruthy();
    expect(mockedApi.get).toHaveBeenCalledWith(
      'incidents',
      expect.objectContaining({ params: { page: 1 } })
    );
  });

  it('displays BRL formatted value (REQ-MOB-06)', async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: [makeIncident({ value: '150.00' })],
      headers: { 'x-total-count': '1' },
    } as any);
    const { findByText } = renderIncidents();
    // Hermes Intl: "R$ 150,00" with a non-breaking space (\xa0) — match loosely
    const el = await findByText(/R\$.*150,00/);
    expect(el).toBeTruthy();
  });

  it('displays total count in header (REQ-MOB-01)', async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: [makeIncident()],
      headers: { 'x-total-count': '42' },
    } as any);
    const { findByText } = renderIncidents();
    await findByText(/42 casos/);
  });

  it('casts x-total-count from string to number (fixes legacy bug)', async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: [makeIncident()],
      headers: { 'x-total-count': '1' }, // string from HTTP header
    } as any);
    const { findByText } = renderIncidents();
    // If cast is correct, renders "1 casos" in header
    await findByText(/1 casos/);
    // Initial load only — no duplicate requests
    expect(mockedApi.get).toHaveBeenCalledTimes(1);
  });

  it('does not issue concurrent loads (REQ-MOB-02)', async () => {
    let resolveFirst: (v: unknown) => void = () => {};
    mockedApi.get.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          resolveFirst = resolve;
        }) as any
    );

    renderIncidents();
    // The mount useEffect triggers loadIncidents which sets loading=true and awaits.
    // While awaiting, api.get has been called exactly once.
    await waitFor(() => {
      expect(mockedApi.get).toHaveBeenCalledTimes(1);
    });

    // Resolve to let the test finish cleanly
    await act(async () => {
      resolveFirst({ data: [], headers: { 'x-total-count': '0' } });
    });
  });

  it('stops loading additional pages when total is reached (REQ-MOB-02)', async () => {
    // Page 1 returns 1 item with total=1; only 1 API call should be made.
    mockedApi.get.mockResolvedValue({
      data: [makeIncident()],
      headers: { 'x-total-count': '1' },
    } as any);

    const { findByText } = renderIncidents();
    await findByText('Caso teste');

    // Guard: incidents.length (1) >= total (1) => no second load
    expect(mockedApi.get).toHaveBeenCalledTimes(1);
  });

  it('navigates to Detail with row params on card press (REQ-MOB-01)', async () => {
    mockedApi.get.mockResolvedValueOnce({
      data: [makeIncident()],
      headers: { 'x-total-count': '1' },
    } as any);

    const mockNavigate = jest.fn();
    const fakeProps: any = {
      navigation: { navigate: mockNavigate },
      route: {} as any,
    };
    const { findByText } = render(
      <NavigationContainer>
        <Incidents {...fakeProps} />
      </NavigationContainer>
    );
    const button = await findByText('Ver mais detalhes');
    fireEvent.press(button);
    expect(mockNavigate).toHaveBeenCalledWith(
      'Detail',
      expect.objectContaining({
        row: expect.objectContaining({ id: 1, title: 'Caso teste' }),
      })
    );
  });

  it('handles API error gracefully (catch+finally resets loading, screen stays visible)', async () => {
    // Screen now has try/catch/finally — rejection is caught, loading resets, screen stays visible.
    mockedApi.get.mockRejectedValueOnce(new Error('Network error'));
    const { getByText } = renderIncidents();
    await waitFor(() => {
      // Screen stays mounted and header is visible even after failed load
      expect(getByText('Bem-vindo')).toBeTruthy();
    });
    // Only one call was made (loading guard prevents retry)
    expect(mockedApi.get).toHaveBeenCalledTimes(1);
  });

  it('onEndReached while loading=true is a no-op (branch: if loading return)', async () => {
    // Pause the first load indefinitely so loading=true stays set
    let resolveLoad: (v: unknown) => void = () => {};
    mockedApi.get.mockImplementationOnce(
      () => new Promise(resolve => { resolveLoad = resolve; }) as any
    );

    const { UNSAFE_getByType } = renderIncidents();

    // Wait for the initial api.get call (loading=true is now active)
    await waitFor(() => expect(mockedApi.get).toHaveBeenCalledTimes(1));

    // Fire onEndReached while still loading — hits `if (loading) return;` branch
    await act(async () => {
      const flatList = UNSAFE_getByType(FlatList);
      flatList.props.onEndReached?.();
    });

    // Only the original single call — no duplicate
    expect(mockedApi.get).toHaveBeenCalledTimes(1);

    // Clean up: resolve the pending load
    await act(async () => {
      resolveLoad({ data: [], headers: { 'x-total-count': '0' } });
    });
  });

  it('onEndReached after all pages loaded is a no-op (branch: incidents.length >= total)', async () => {
    // Load 1 item with total=1 — all pages consumed
    mockedApi.get.mockResolvedValueOnce({
      data: [makeIncident()],
      headers: { 'x-total-count': '1' },
    } as any);

    const { UNSAFE_getByType, findByText } = renderIncidents();
    await findByText('Caso teste'); // wait for load to complete

    // Now incidents.length (1) >= total (1) → onEndReached hits the guard branch
    await act(async () => {
      const flatList = UNSAFE_getByType(FlatList);
      flatList.props.onEndReached?.();
    });

    // Still only 1 call — guard prevented a second fetch
    expect(mockedApi.get).toHaveBeenCalledTimes(1);
  });
});
