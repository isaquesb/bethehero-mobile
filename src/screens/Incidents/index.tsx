import React from 'react';
import { View, Text } from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';

import { RootStackParamList } from '../../types/navigation';

type Props = StackScreenProps<RootStackParamList, 'Incidents'>;

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Incidents(_props: Props) {
  return (
    <View>
      <Text>Incidents (stub — implemented in Plan 03)</Text>
    </View>
  );
}
