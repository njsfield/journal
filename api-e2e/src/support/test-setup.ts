/* eslint-disable */
import { config } from 'dotenv';
import { resolve } from 'path';
import axios from 'axios';

config({ path: resolve(__dirname, '../../../.env'), quiet: true });

module.exports = async function () {
  const host = process.env.API_HOST || 'localhost';
  const port = process.env.API_PORT || '3000';
  axios.defaults.baseURL = `http://${host}:${port}`;
};
