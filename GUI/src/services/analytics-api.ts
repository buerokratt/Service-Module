import axios from 'axios';

const instance = axios.create({
  baseURL: import.meta.env.REACT_APP_RUUTER_V2_ANALYTICS_API_URL,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
  },
  withCredentials: true,
});


export default instance;
