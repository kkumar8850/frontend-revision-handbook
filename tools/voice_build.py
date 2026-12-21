"""Records the interviewer's lines with Kokoro, a free open-source voice (Apache 2.0), into voice/<hash>.mp3.
Only missing lines are recorded, so run it again after adding or changing questions:

  bash build.sh && node tools/voice_list.js
  pip install kokoro-onnx soundfile
  # model files: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
  python3 tools/voice_build.py kokoro-v1.0.onnx voices-v1.0.bin [part] [parts]
"""
import json, os, subprocess, sys
import numpy as np, onnxruntime as rt
from kokoro_onnx import Kokoro
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', 'voice'); os.makedirs(out, exist_ok=True)
part, parts = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (0, 1)
o = rt.SessionOptions(); o.intra_op_num_threads = max(1, (os.cpu_count() or 1) // parts)
k = Kokoro.from_session(rt.InferenceSession(sys.argv[1], o, providers=['CPUExecutionProvider']), sys.argv[2])
first = ['line', 'js', 'react', 'dsa-basics', 'arrays', 'search-sort', 'html', 'css', 'nodejs', 'typescript', 'browser', 'nextjs', 'python']
todo = sorted(json.load(open(os.path.join(here, 'voice_list.json'))).items(), key=lambda x: first.index(x[1]['k']) if x[1]['k'] in first else 99)
for n, (name, x) in enumerate(todo):
    f = os.path.join(out, name + '.mp3')
    if n % parts != part or os.path.exists(f): continue
    a, sr = k.create(x['s'], voice='af_heart', speed=1.0, lang='en-us')
    a = np.clip(a * (0.89 / max(0.05, np.abs(a).max())), -1, 1)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '32k', '-f', 'mp3', f + '.part'], input=(a * 32767).astype('<i2').tobytes(), check=True)
    os.rename(f + '.part', f)
print('done', part)
