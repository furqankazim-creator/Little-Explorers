"""Generate common vocabulary labels and short illustrative phrases only. No stories or personal data."""
import asyncio,hashlib,json,pathlib,sys
import edge_tts
ROOT=pathlib.Path(__file__).resolve().parent.parent
VOICES={'ar':'ar-SA-ZariyahNeural','en':'en-US-AriaNeural'}
async def main():
    entries=json.loads(pathlib.Path(sys.argv[1]).read_text())
    assert all(e['kind'] in ('word','phrase') and len(e['text'])<100 for e in entries)
    output=ROOT/'assets'/'audio'/'vocabulary';output.mkdir(parents=True,exist_ok=True)
    sem=asyncio.Semaphore(2)
    async def generate(e):
        dest=output/e['file']
        if dest.exists() and dest.stat().st_size>1024:return
        async with sem:
            for attempt in range(4):
                try:
                    temp=dest.with_suffix('.partial')
                    await asyncio.wait_for(edge_tts.Communicate(e['text'],VOICES[e['language']],rate='-10%').save(str(temp)),40)
                    assert temp.stat().st_size>1024
                    temp.replace(dest);print('Ready: '+e['file'],flush=True);return
                except Exception:
                    if attempt==3:raise
                    await asyncio.sleep(2**attempt)
    await asyncio.gather(*(generate(e) for e in entries))
    metadata={'provider':'Microsoft Edge text-to-speech via edge-tts','voices':VOICES,'rate':'-10%','generated':'2026-11-18','entries':[{**e,'sha256':hashlib.sha256((output/e['file']).read_bytes()).hexdigest()} for e in entries]}
    (output/'manifest.json').write_text(json.dumps(metadata,ensure_ascii=False,indent=2)+'\n')
    lines=['// Bundled common words and short bilingual phrases.','export const VOCABULARY_AUDIO: Record<string, number> = {']
    lines += [f"  {json.dumps(e['language']+':'+e['text'],ensure_ascii=False)}: require('../assets/audio/vocabulary/{e['file']}')," for e in entries]
    (ROOT/'src'/'vocabularyAudio.ts').write_text('\n'.join(lines+['};','']))
    print(f'Completed {len(entries)} clips.',flush=True)
asyncio.run(main())
