import axios from 'axios';

let url = import.meta.env.REACT_APP_RUUTER_API_URL;
if (import.meta.env.REACT_APP_LOCAL === 'true') {
  url = '/generic';
}

const instance = axios.create({
  baseURL: url,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
  },
  withCredentials: true,
});


export default instance;
