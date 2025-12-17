/* eslint-disable */
import dotenvx from '@dotenvx/dotenvx';
import axios from 'axios';
import * as path from 'path';

// Load environment variables from API's .env files
// This ensures we use the same secrets (like ACCESS_TOKEN_SECRET) as the running API
dotenvx.config({
  path: [
    path.join(__dirname, '../../../api/.env.local'),
    path.join(__dirname, '../../../api/.env'),
  ],
  quiet: true
});

module.exports = async function () {
  const host = process.env.API_HOST || 'localhost';
  const port = process.env.API_PORT || '3000';
  axios.defaults.baseURL = `http://${host}:${port}`;
};
