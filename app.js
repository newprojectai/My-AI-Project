// MY project - front-end script
const form = document.getElementById('videoForm');
const statusEl = document.getElementById('status');
const resultEl = document.getElementById('result');
const videoEl = document.getElementById('outVideo');
const downloadLink = document.getElementById('downloadLink');
const resetBtn = document.getElementById('resetBtn');
const examples = document.querySelectorAll('.example');
const yearEl = document.getElementById('year');
yearEl.textContent = new Date().getFullYear();

examples.forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('prompt').value = btn.textContent.trim();
    document.getElementById('prompt').focus();
  });
});

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const prompt = document.getElementById('prompt').value.trim();
  const duration = parseInt(document.getElementById('duration').value || '4', 10);
  const seed = document.getElementById('seed').value ? parseInt(document.getElementById('seed').value, 10) : undefined;

  if(!prompt){
    statusEl.textContent = 'Please write a prompt first.';
    return;
  }

  statusEl.textContent = 'Submitting to Pika…';
  resultEl.classList.add('hidden');
  videoEl.removeAttribute('src');
  videoEl.load();

  try {
    // Call our serverless function to protect the API key
    const res = await fetch('/api/pika', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, duration, seed })
    });

    if(!res.ok){
      const t = await res.text();
      throw new Error(`API error: ${res.status} ${t}`);
    }

    const job = await res.json(); // { id }
    statusEl.textContent = 'Job created. Generating video…';

    // Poll for completion
    let attempts = 0;
    let done = false;
    let videoUrl = null;

    while(!done && attempts < 120){ // up to ~2 minutes if polling every second
      await new Promise(r => setTimeout(r, 1000));
      attempts++;
      const check = await fetch(`/api/pika?job_id=${encodeURIComponent(job.id)}`);
      const payload = await check.json();

      if(payload.status === 'succeeded'){
        done = true;
        videoUrl = payload.video_url;
      } else if(payload.status === 'failed'){
        throw new Error(payload.error || 'Video generation failed');
      } else {
        statusEl.textContent = `Generating… (${attempts}s)`;
      }
    }

    if(!videoUrl) throw new Error('Timed out waiting for video. Try a shorter prompt.');

    videoEl.src = videoUrl;
    videoEl.load();
    resultEl.classList.remove('hidden');
    statusEl.textContent = 'Done!';
    downloadLink.href = videoUrl;
    downloadLink.download = 'my-project-video.mp4';
  } catch (err){
    console.error(err);
    statusEl.textContent = err.message || String(err);
  }
});

resetBtn.addEventListener('click', () => {
  resultEl.classList.add('hidden');
  document.getElementById('prompt').value = '';
  statusEl.textContent = '';
});
