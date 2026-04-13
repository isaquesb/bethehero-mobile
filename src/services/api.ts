import axios from 'axios';
import Constants from 'expo-constants';

const apiUrl =
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ??
  'http://localhost:3333';

const api = axios.create({
  baseURL: apiUrl,
});

export default api;
