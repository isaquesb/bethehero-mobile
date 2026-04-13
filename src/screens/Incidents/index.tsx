import React, { useCallback, useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { StackScreenProps } from '@react-navigation/stack';
import { FlatList, Image, Text, TouchableOpacity, View } from 'react-native';

import api from '../../services/api';
import { Incident } from '../../types/api';
import { RootStackParamList } from '../../types/navigation';
import { formatBRL } from '../../utils/formatters';
import styles from './styles';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const logoImg = require('../../../assets/logo.png');

type Props = StackScreenProps<RootStackParamList, 'Incidents'>;

export function Incidents({ navigation }: Props) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);

  const loadIncidents = useCallback(async () => {
    if (loading) return;
    if (total > 0 && incidents.length >= total) return;

    setLoading(true);
    try {
      const response = await api.get<Incident[]>('incidents', {
        params: { page },
      });
      // Fix legacy bug: x-total-count is a string header; cast to number for proper comparison.
      const totalCount = Number(response.headers['x-total-count']);
      setIncidents(prev => [...prev, ...response.data]);
      setPage(prev => prev + 1);
      setTotal(totalCount);
    } catch {
      // Network/API error: silently swallow — list stays in last known state.
      // A production app would set an error state here; out of scope for this phase.
    } finally {
      setLoading(false);
    }
  }, [loading, total, incidents.length, page]);

  useEffect(() => {
    loadIncidents();
    // Run once on mount — loadIncidents is stable via useCallback but first-run is explicit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function navigateToDetail(row: Incident) {
    navigation.navigate('Detail', { row });
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Image source={logoImg} />
        <Text style={styles.headerText}>
          Total de <Text style={styles.headerTextBold}>{total} casos</Text>.
        </Text>
      </View>

      <Text style={styles.title}>Bem-vindo</Text>
      <Text style={styles.description}>
        Escolha um dos casos abaixo e salve o dia:
      </Text>

      <FlatList
        data={incidents}
        keyExtractor={row => String(row.id)}
        showsVerticalScrollIndicator={false}
        onEndReached={loadIncidents}
        onEndReachedThreshold={0.4}
        style={styles.incidentList}
        renderItem={({ item: row }) => (
          <View style={styles.incident}>
            <Text style={styles.incidentProperty}>ONG:</Text>
            <Text style={styles.incidentValue}>{row.ong.name}</Text>

            <Text style={styles.incidentProperty}>CASO:</Text>
            <Text style={styles.incidentValue}>{row.title}</Text>

            <Text style={styles.incidentProperty}>Valor:</Text>
            <Text style={styles.incidentValue}>{formatBRL(row.value)}</Text>

            <TouchableOpacity
              style={styles.detailsButton}
              onPress={() => navigateToDetail(row)}
            >
              <Text style={styles.detailsButtonText}>Ver mais detalhes</Text>
              <Feather name="arrow-right" size={16} color="#E02041" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}
