import React from 'react';
import { Feather } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { Image, Linking, Text, TouchableOpacity, View } from 'react-native';
import * as MailComposer from 'expo-mail-composer';

import { RootStackParamList } from '../../types/navigation';
import { formatBRL } from '../../utils/formatters';
import styles from './styles';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const logoImg = require('../../../assets/logo.png');

type Props = StackScreenProps<RootStackParamList, 'Detail'>;

export function Detail({ route, navigation }: Props) {
  const { row } = route.params;
  const message = `Ola ${row.ong.name}, estou entrando com contato, pois gostaria de ajudar no caso ${row.title}.`;

  function navigateBack() {
    navigation.goBack();
  }

  function sendMail() {
    MailComposer.composeAsync({
      subject: `Herói do caso: ${row.title}`,
      recipients: [row.ong.email],
      body: message,
    });
  }

  function sendWhats() {
    Linking.openURL(
      `whatsapp://send?phone=${row.ong.cellphone}&text=${message}`
    );
  }

  return (
    <View>
      <View style={styles.header}>
        <Image source={logoImg} />
        <TouchableOpacity testID="back-button" style={styles.detailsButton} onPress={navigateBack}>
          <Feather name="arrow-left" size={28} color="#E02041" />
        </TouchableOpacity>
      </View>

      <View style={styles.incident}>
        <Text style={[styles.incidentProperty, { marginTop: 0 }]}>ONG:</Text>
        <Text style={styles.incidentValue}>
          {row.ong.name} de {row.ong.city} / {row.ong.uf}
        </Text>

        <Text style={styles.incidentProperty}>CASO:</Text>
        <Text style={styles.incidentValue}>{row.title}</Text>

        <Text style={styles.incidentProperty}>Valor:</Text>
        <Text style={styles.incidentValue}>{formatBRL(row.value)}</Text>
      </View>

      <View style={styles.contactBox}>
        <Text style={styles.heroTitle}>Salve o dia!</Text>
        <Text style={styles.heroTitle}>Seja o herói desse caso.</Text>

        <Text style={styles.heroDescription}>Entre em contato:</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.action} onPress={sendWhats}>
            <Text style={styles.actionText}>WhatsApp</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.action} onPress={sendMail}>
            <Text style={styles.actionText}>E-mail</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
