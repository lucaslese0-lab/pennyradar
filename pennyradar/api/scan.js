export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { zip, stores } = req.body;
  if (!zip || !/^\d{5}$/.test(zip)) return res.status(400).json({ error: 'Invalid ZIP code' });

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
        messages: [{
          role: 'user',
          content: `You are a retail clearance expert. Generate a realistic list of 8-10 penny items and deep clearance deals shoppers might find near ZIP code ${zip}.

Stores to include: ${stores.join(', ')}

Return ONLY valid JSON, no markdown. Format:
{
  "deals": [
    {
      "name": "Specific product name with brand/model",
      "store": "homedepot|lowes|walmart|target|dollar",
      "price": 0.01,
      "originalPrice": 24.99,
      "category": "penny|hot|clearance",
      "sku": "9-digit number",
      "emoji": "relevant emoji",
      "tip": "One practical tip for finding or buying this"
    }
  ]
}

Rules: penny=$0.01, hot=$0.50-$3, clearance=up to 90% off. Use real brand names. Only use stores from: ${stores.join(', ')}`
        }]
      })
    });

    const data = await response.json();
    const text = data.content.map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);
    res.status(200).json(parsed);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch deals', detail: err.message });
  }
}
