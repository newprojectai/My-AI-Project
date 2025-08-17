// /api/pika — Vercel Edge/Node function (Node runtime)
import fetch from 'node-fetch';

export default async function handler(req, res){
  const PIKA_API_KEY = process.env.PIKA_API_KEY;
  const PIKA_API_BASE = process.env.PIKA_API_BASE || 'https://api.pika.art/v1';

  if(!PIKA_API_KEY){
    return res.status(500).json({ error: 'Missing PIKA_API_KEY env var' });
  }

  try {
    if(req.method === 'POST'){
      const { prompt, duration = 4, seed } = req.body || {};
      if(!prompt) return res.status(400).json({ error: 'Missing prompt' });

      // 1) Create a generation job (endpoint/fields may differ — check Pika docs)
      const create = await fetch(`${PIKA_API_BASE}/videos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PIKA_API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt,
          duration, // seconds
          seed,
          // Add other params per API (fps, resolution, guidance, etc.)
        })
      });

      if(!create.ok){
        const text = await create.text();
        return res.status(create.status).send(text);
      }

      const job = await create.json(); // expect { id, status, ... }
      return res.status(200).json({ id: job.id || job.request_id || job.job_id || job.id });
    }

    if(req.method === 'GET'){
      const { job_id } = req.query;
      if(!job_id) return res.status(400).json({ error: 'Missing job_id' });

      // 2) Poll job status
      const poll = await fetch(`${PIKA_API_BASE}/videos/${encodeURIComponent(job_id)}`, {
        headers: { 'Authorization': `Bearer ${process.env.PIKA_API_KEY}` }
      });

      if(!poll.ok){
        const text = await poll.text();
        return res.status(poll.status).send(text);
      }

      const data = await poll.json();
      // Normalize response shape for the front-end
      const status = data.status || data.state || (data.output_url ? 'succeeded' : 'pending');
      const video_url = data.video_url || data.output_url || (data.result && data.result.video_url);

      return res.status(200).json({ status, video_url, error: data.error });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err){
    console.error(err);
    return res.status(500).json({ error: err.message || String(err) });
  }
}
