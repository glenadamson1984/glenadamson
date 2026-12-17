import { gunzipSync } from 'node:zlib';
import { growthAuthenticated } from './growth-auth.mjs';

// No record file is imported here: health data is supplied only at runtime.
export function readGrowthRecord(req) {
  if (!growthAuthenticated(req)) throw new Error('Private access required.');
  const value = process.env.GROWTH_RECORD_JSON;
  if (!value) throw new Error('Growth record is not configured.');
  const stored = JSON.parse(value);
  const record = stored?.encoding === 'gzip-base64'
    ? JSON.parse(gunzipSync(Buffer.from(stored.data, 'base64'), { maxOutputLength: 1024 * 1024 }).toString('utf8'))
    : stored;
  if (record.version !== 1 || !record.person?.name || !Array.isArray(record.measurements) || !Array.isArray(record.methods)) {
    throw new Error('Growth record format is invalid.');
  }
  return record;
}
