// Capture a short, optional message. Audio never leaves this page.
(() => {
  'use strict';
  const Context = window.AudioContext || window.webkitAudioContext;
  const interrupted = '录音中断了，请回到页面重录，或直接写下来。';
  const unsupported = '这里暂时不能录音，可以写字。';
  let ctx, recording;
  function context() {
    if (!ctx || ctx.state === 'closed') ctx = new Context();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    return ctx;
  }

  function wav(buffer) {
    const n = Math.min(buffer.length, Math.floor(15 * buffer.sampleRate));
    const data = new DataView(new ArrayBuffer(44 + 2 * n));
    const tag = (offset, str) => [...str].forEach((s,i) => data.setUint8(offset+i,s.charCodeAt(0)));
    tag(0, 'RIFF'); tag(8, 'WAVEfmt '); tag(36, 'data');
    for (const [at, value] of [[4, 36+n*2], [16, 16], [24, buffer.sampleRate], [28, buffer.sampleRate*2], [40,n*2]])
      data.setUint32(at, value, true);
    for (const [at, value] of [[20, 1], [22, 1], [32, 2], [34, 16]]) data.setUint16(at, value, true);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < n; i++)
      data.setInt16(44+2*i, Math.round(Math.max(-1,Math.min(1,samples[i]))*32767), true);
    return new Blob([data], {type:'audio/wav'});
  }

  function release(r) {
    clearTimeout(r.timer);
    clearTimeout(r.mutedTimer);
    cancelAnimationFrame(r.frame);
    r.node?.disconnect();
    if (r.rec?.state === 'recording') r.rec.stop();
    r.stream?.getTracks().forEach(track => track.stop());
  }
  function complete(r, error, url) {
    if (!r || r !== recording) return;
    recording = null;
    release(r);
    r.done(error, url, r.bands);
  }
  function cancel() {
    const r = recording;
    recording = null;
    if (r) release(r);
  }
  function finish() {
    const r = recording;
    if (!r || r.saving) return;
    if (!r.rec) return complete(r, '已取消录音。');
    r.saving = true;
    r.duration = (performance.now() - r.start) / 1000;
    release(r);
    r.timer = setTimeout(() => complete(r, interrupted), 8000);
  }

  async function save(r) {
    if (recording !== r) return;
    if (!r.saving) return complete(r, interrupted);
    if (r.duration < .55) return complete(r, '这段太短了，多说一小句吧。');
    const type = (r.chunks[0]?.type || r.rec.mimeType).split(';')[0];
    let blob = new Blob(r.chunks, {type});
    if (!blob.size || !/^audio\/(mp4|ogg|webm|aac|x-m4a|m4a|mpeg|mp3|wav)$/i.test(type))
      return complete(r, unsupported);
    try {
      const buffer = await ctx.decodeAudioData(await blob.arrayBuffer());
      const pcm = buffer.getChannelData(0);
      for (let i = 0; i < pcm.length; i++) r.peak = Math.max(r.peak, Math.abs(pcm[i]));
      if ((/webm|ogg/i.test(type) || buffer.duration > 15) && buffer.sampleRate <= 96000)
        blob = wav(buffer);
    } catch { /* Some browsers can play their native format only via <audio>. */ }
    if (recording !== r) return;
    if (r.peak < .003) return complete(r, '没听到声音，请靠近麦克风再试一次。');
    if (blob.size > 3 * 1024 * 1024) return complete(r, '录音太大了，请试试短一点的一句。');
    const reader = new FileReader();
    reader.onload = () => complete(r, null, reader.result);
    reader.onerror = () => complete(r, interrupted);
    reader.readAsDataURL(blob);
  }

  function observe(r, c, onFrame) {
    r.node = c.createMediaStreamSource(r.stream);
    const a = c.createAnalyser();
    a.fftSize = 2048;
    a.smoothingTimeConstant = .65;
    r.node.connect(a);
    const samples = new Float32Array(a.fftSize), spectrum = new Float32Array(a.frequencyBinCount);
    let level = 0, total = 0, count = 0, index = 0;
    function measure() {
      if (recording !== r || r.saving) return;
      const elapsed = Math.min(15, (performance.now() - r.start) / 1000);
      a.getFloatTimeDomainData(samples);
      a.getFloatFrequencyData(spectrum);
      let power = 0, weighted = 0, sum = 0;
      for (let i=0; i<samples.length; i++) {
        power += samples[i] ** 2;
        r.peak = Math.max(r.peak, Math.abs(samples[i]));
      }
      const raw = Math.min(1, Math.max(0, (10*Math.log10(power/samples.length + 1e-10)+62)/47));
      level += (raw-level) * (raw > level ? .39 : .19);
      for (let i=1; i<spectrum.length && i*c.sampleRate/a.fftSize < 6500; i++) {
        const magnitude = 10 ** (spectrum[i] / 20);
        weighted += i * magnitude;
        sum += magnitude;
      }
      const centroid = weighted * c.sampleRate / a.fftSize / (sum || 1);
      // Each eighth of a second stores a smoothed mix of loudness and timbre.
      const bin = Math.floor(elapsed * 8);
      if (bin !== index) { index = bin; count = total = 0; }
      while (r.bands.length < bin) r.bands.push(0);
      total += level * (.64 + .36 * Math.min(1, centroid/3000));
      r.bands[bin] = Math.round(1000 * total / ++count) / 1000;
      onFrame(elapsed, level, r.bands.slice());
      if (elapsed >= 15) finish();
      else r.frame = requestAnimationFrame(measure);
    }
    onFrame(0, 0, []);
    r.frame = requestAnimationFrame(measure);
  }

  async function record(onFrame, done) {
    if (recording) return;
    if (!Context || !window.MediaRecorder || !navigator.mediaDevices?.getUserMedia)
      return done(unsupported);
    const r = recording = {done, bands:[], chunks:[], peak:0};
    try {
      const c = context();
      const stream = await navigator.mediaDevices.getUserMedia({audio: {channelCount:1}});
      if (r !== recording) return stream.getTracks().forEach(t => t.stop());
      r.stream = stream;
      if (document.hidden) return complete(r, interrupted);
      const formats = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm', ''];
      for (const mimeType of formats) {
        try {
          if (mimeType && !MediaRecorder.isTypeSupported(mimeType)) continue;
          r.rec = new MediaRecorder(stream, mimeType ? {mimeType} : {});
          break;
        } catch { /* probe next supported container */ }
      }
      if (!r.rec) return complete(r, unsupported);
      const track = stream.getAudioTracks()[0];
      track.onended = () => { if (!r.saving) complete(r, interrupted); };
      track.onmute = () => {
        if (!r.saving) r.mutedTimer = setTimeout(() => {
          if (track.muted && !r.saving) complete(r, interrupted);
        }, 650);
      };
      track.onunmute = () => clearTimeout(r.mutedTimer);
      r.rec.ondataavailable = e => { if (e.data.size) r.chunks.push(e.data); };
      r.rec.onerror = () => complete(r, interrupted);
      r.rec.onstop = () => save(r);
      r.rec.start();
      r.start = performance.now();
      r.timer = setTimeout(finish, 15000);
      observe(r, c, onFrame);
    } catch (e) {
      complete(r, ['NotAllowedError','SecurityError'].includes(e.name)
        ? '麦克风未获授权，也可以只写字。'
        : '麦克风暂时不可用，请稍后再试，或直接写下来。');
    }
  }
  function leave() {
    if (!recording?.saving) complete(recording, interrupted);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); });
  window.addEventListener('pagehide', leave);
  window.Sound = { record, finish, cancel };
})();
