import { growthAuthenticated, privateHeaders } from '../../src/server/growth-auth.mjs';
import { readGrowthRecord } from '../../src/server/growth-record.mjs';

export default function handler(req, res) {
  privateHeaders(res);
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  if (!growthAuthenticated(req)) return res.status(401).json({ error: 'Private access required.' });
  try {
    const record = readGrowthRecord(req);
    res.setHeader('Content-Disposition', 'attachment; filename="growth-record.json"');
    return res.status(200).json(record);
  } catch {
    return res.status(503).json({ error: 'The private record is currently unavailable.' });
  }
}
