import { Incident } from './api';

export type RootStackParamList = {
  Incidents: undefined;
  Detail: { row: Incident };
};
