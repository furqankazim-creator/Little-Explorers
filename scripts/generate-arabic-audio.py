"""Optional build-time tool. Requires edge-tts; sends only bundled lesson text.
Usage: python scripts/generate-arabic-audio.py /path/to/audio-manifest.json
The application itself makes no requests to the generation service.
"""
import asyncio
import hashlib
import json
import pathlib
import sys
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
VOICE = 'ar-SA-ZariyahNeural'

async def main():
    entries = json.loads(pathlib.Path(sys.argv[1]).read_text())
    # Story export needs explicit user approval. Default to common vocabulary nouns only.
    if '--include-stories' not in sys.argv:
        entries = [entry for entry in entries if entry['kind'] == 'word']
    output = ROOT / 'assets' / 'audio' / 'ar'
    output.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(2)
    async def generate(entry):
        file = output / entry['file']
        if file.exists() and file.stat().st_size > 1024:
            return
        async with semaphore:
            for attempt in range(4):
                try:
                    temporary = file.with_suffix('.partial')
                    await asyncio.wait_for(edge_tts.Communicate(entry['text'], VOICE, rate='-10%').save(str(temporary)), timeout=40)
                    if temporary.stat().st_size < 1024:
                        raise ValueError('Audio is empty')
                    temporary.replace(file)
                    print(f"Ready: {entry['file']}", flush=True)
                    return
                except Exception as error:
                    if attempt == 3:
                        raise RuntimeError(f"Failed: {entry['file']}") from error
                    await asyncio.sleep(2 ** attempt)
    await asyncio.gather(*(generate(entry) for entry in entries))
    metadata = {'provider': 'Microsoft Edge text-to-speech via edge-tts', 'voice': VOICE, 'rate': '-10%', 'generated': '2026-11-16', 'entries': [{**e,'sha256':hashlib.sha256((output/e['file']).read_bytes()).hexdigest()} for e in entries]}
    (output/'manifest.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
    lines = ["// Bundled Arabic pronunciation and stories; generated from the fixed lesson content.", "export const ARABIC_AUDIO: Record<string, number> = {"]
    lines += [f"  {json.dumps(e['text'],ensure_ascii=False)}: require('../assets/audio/ar/{e['file']}')," for e in entries]
    lines += ['};', '']
    (ROOT/'src'/'arabicAudio.ts').write_text('\n'.join(lines))
    print(f'Completed {len(entries)} audio files.', flush=True)

asyncio.run(main())
