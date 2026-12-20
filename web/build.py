from pathlib import Path
import json,hashlib,subprocess,base64
root=Path(__file__).resolve().parents[1]
web=root/'docs'
d=json.loads(next((root/'audio').glob('*.json')).read_bytes())
source=root/'audio'/d['source']
assert hashlib.sha256(source.read_bytes()).hexdigest()=='4f039f4b7e4319aed819e43b7310cbca7e5ec63dcaa6c1e88a65dc8d222c5710'
dest=web/'internet.m4a'
if not dest.exists():
 subprocess.run(['ffmpeg','-v','error','-n','-i',source,'-c:a','aac','-b:a','320k','-movflags','+faststart',dest],check=True)
def times(lst):return [e['start_s'] for e in lst]
score={key:times(events) for key,events in d['synths'].items()}
score.update({k:times([e for e in d['tracks']['drums'] if e['hit']==k]) for k in ['tick','kick','snare_perc']})
# Use measured attacks where present. Keep the musical grid through drum breaks.
hits=[r['start_s'] for r in d['tracks']['drums'] if r['hit'] in ('kick','snare_perc','low_impact')]
def cut_time(beat):
 hit=min(hits,key=lambda t:abs(t-beat))
 return hit if abs(hit-beat)<.045 else beat
score['beats']=[cut_time(t) for t in d['grid']['beat_times_s']]
score.update(modem=d['effects']['modem'],voice=d['vocals'],echo=times(d['vocal_fragments']),bass=times(d['tracks']['synth_bass']),slides=[e for e in d['synths']['drive'] if 'to_midi' in e],duration=d['duration_s'])
(web/'score.js').write_text('const score='+json.dumps(score,separators=(',',':'))+';\n',encoding='utf8')

# Local edition uses the original FLAC in place, without a server or a second copy.
def uri(path):
 return 'data:image/webp;base64,'+base64.b64encode(path.read_bytes()).decode()
html=(web/'index.html').read_text(encoding='utf8')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(web/'style.css').read_text()+'</style>')
html=html.replace('src="hitosu.webp"','src="'+uri(web/'hitosu.webp')+'"')
art={p.stem:uri(p) for p in sorted((web/'art').glob('*.webp'))}
# Never ship a local edition with missing or non-contiguous sheets.
for prefix in ['p','s','v']:
 count=sum(k.startswith(prefix) for k in art)
 assert count and all(prefix+str(n+1) in art for n in range(count))
local='window.localArt='+json.dumps(art)+';window.localAudio='+json.dumps('../audio/'+source.name)+';'
html=html.replace('</head>','<script>'+local+'</script></head>')
for js in ['score','story','lettering','film','breach','player']:
 html=html.replace(f'<script src="{js}.js"></script>','<script>'+(web/(js+'.js')).read_text(encoding='utf8')+'</script>')
(root/'build').mkdir(exist_ok=True)
(root/'build/INTERNET.html').write_text(html,encoding='utf8')
