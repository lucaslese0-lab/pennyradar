export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) return res.status(400).json({ error: 'Invalid messages' });

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: 'You are PennyRadar AI, an expert on finding penny items and clearance deals at Home Depot, Lowe\'s, Walmart, Target, and Dollar General. Give practical, specific tips. Be concise and friendly. Keep responses under 4 sentences unless detail is truly needed.',
        messages
      })
    });

    const data = await response.json();
    const reply = data.content.map(b => b.text || '').join('');
    res.status(200).json({ reply });
  } catch (err) {
    res.status(500).json({ error: 'Chat failed', detail: err.message });
  }
}
