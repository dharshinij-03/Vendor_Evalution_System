import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Resolve .env relative to the server folder regardless of where Node is started
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const envPath = path.join(__dirname, '../.env');
const result = dotenv.config({ path: envPath });

// As an extra safety measure, explicitly copy parsed values onto process.env
if (result?.parsed) {
  for (const [key, value] of Object.entries(result.parsed)) {
    if (process.env[key] === undefined || process.env[key] === '') {
      process.env[key] = value;
    }
  }
}

