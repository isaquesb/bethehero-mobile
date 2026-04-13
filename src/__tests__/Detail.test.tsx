import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Linking } from 'react-native';
import * as MailComposer from 'expo-mail-composer';

import { Detail } from '../screens/Detail';
import { Incident } from '../types/api';

jest.spyOn(Linking, 'openURL').mockImplementation(async () => true);

const mockRow: Incident = {
  id: 7,
  title: 'Cadelinha atropelada',
  description: 'Precisa de cirurgia',
  value: '500.00',
  created_at: '2020-03-25T00:00:00.000Z',
  ong: {
    id: 'abc12345',
    name: 'ONG Solidaria',
    cellphone: '11999998888',
    email: 'contato@ong.com',
    city: 'Rio de Janeiro',
    uf: 'RJ',
    created_at: '2020-03-25T00:00:00.000Z',
  },
};

function renderDetail(navOverrides: Partial<{ goBack: jest.Mock }> = {}) {
  const goBack = navOverrides.goBack ?? jest.fn();
  const props: any = {
    route: { params: { row: mockRow }, key: 'Detail-1', name: 'Detail' },
    navigation: { goBack },
  };
  return { ...render(<Detail {...props} />), goBack };
}

describe('Detail screen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('displays incident data from route.params.row (REQ-MOB-03)', () => {
    const { getByText } = renderDetail();
    expect(getByText('Cadelinha atropelada')).toBeTruthy();
    expect(getByText('ONG Solidaria de Rio de Janeiro / RJ')).toBeTruthy();
    expect(getByText(/R\$.*500,00/)).toBeTruthy();
  });

  it('displays the contact section labels', () => {
    const { getByText } = renderDetail();
    expect(getByText('Salve o dia!')).toBeTruthy();
    expect(getByText('Seja o herói desse caso.')).toBeTruthy();
    expect(getByText('Entre em contato:')).toBeTruthy();
  });

  it('opens WhatsApp deep-link with ONG cellphone and message (REQ-MOB-04)', () => {
    const { getByText } = renderDetail();
    fireEvent.press(getByText('WhatsApp'));
    expect(Linking.openURL).toHaveBeenCalledWith(
      expect.stringContaining('whatsapp://send?phone=11999998888')
    );
    expect(Linking.openURL).toHaveBeenCalledWith(
      expect.stringContaining('Cadelinha atropelada')
    );
  });

  it('opens email composer with ONG email and subject (REQ-MOB-05)', () => {
    const { getByText } = renderDetail();
    fireEvent.press(getByText('E-mail'));
    expect(MailComposer.composeAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        recipients: ['contato@ong.com'],
        subject: 'Herói do caso: Cadelinha atropelada',
        body: expect.stringContaining('Ola ONG Solidaria'),
      })
    );
  });

  it('calls navigation.goBack on back button press', () => {
    const goBack = jest.fn();
    const { getByTestId } = renderDetail({ goBack });
    // back-button testID was added to the TouchableOpacity in Detail/index.tsx
    fireEvent.press(getByTestId('back-button'));
    expect(goBack).toHaveBeenCalled();
  });

  it('displays the incident case label', () => {
    const { getByText } = renderDetail();
    // Detail screen shows CASO label and title — description is in the message string, not rendered
    expect(getByText('CASO:')).toBeTruthy();
    expect(getByText('Cadelinha atropelada')).toBeTruthy();
  });
});
