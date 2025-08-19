/*
  Simple local Stream token server for development.
  Do NOT ship your API secret inside the app; keep this server private.
*/

const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { StreamChat } = require('stream-chat');

const PORT = process.env.PORT || 5050;
const STREAM_API_KEY = process.env.STREAM_API_KEY;
const STREAM_API_SECRET = process.env.STREAM_API_SECRET;

if (!STREAM_API_KEY || !STREAM_API_SECRET) {
  // eslint-disable-next-line no-console
  console.error('Missing STREAM_API_KEY/STREAM_API_SECRET in environment');
  process.exit(1);
}

const serverClient = StreamChat.getInstance(STREAM_API_KEY, STREAM_API_SECRET);

const app = express();
app.use(cors());
app.use(express.json());

app.get('/token', (req, res) => {
  const userId = req.query.user_id;
  if (!userId) return res.status(400).json({ error: 'user_id is required' });
  try {
    const token = serverClient.createToken(userId);
    return res.json({ token });
  } catch (e) {
    return res.status(500).json({ error: 'failed_to_generate_token' });
  }
});

app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`Stream token server listening on http://localhost:${PORT}`);
});



