/* eslint-disable */
import dotenvx from '@dotenvx/dotenvx';
import axios from 'axios';

dotenvx.config({ quiet: true });

module.exports = async function () {
  const host = process.env.API_HOST || 'localhost';
  const port = process.env.API_PORT || '3000';
  axios.defaults.baseURL = `http://${host}:${port}`;
};
