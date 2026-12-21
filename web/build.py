from pathlib import Path
import array,base64,hashlib,json,math,subprocess,sys
root=Path(__file__).resolve().parents[1]
web=root/'docs'
d=json.loads(next((root/'audio').glob('*.json')).read_bytes())
source=root/'audio'/d['source']
assert hashlib.sha256(source.read_bytes()).hexdigest()=='4f039f4b7e4319aed819e43b7310cbca7e5ec63dcaa6c1e88a65dc8d222c5710'
dest=web/'internet.m4a'
if not dest.exists():
 subprocess.run(['ffmpeg','-v','error','-n','-i',source,'-c:a','aac','-b:a','320k','-movflags','+faststart',dest],check=True)

def meter_track(start,end):
 # Decode each studio sequence plus preroll for the analog response.
 rate=60
 first=math.floor(start)-1
 size=48000//rate
 raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(first),'-i',source,
   '-t',str(math.ceil(end)-first),'-ac','2','-ar','48000','-f','f32le','-'])
 pcm=array.array('f',raw)
 if sys.byteorder!='little':pcm.byteswap()
 levels=[]
 current=[0.,0.]
 attack,release=(1-math.exp(-1/(rate*tau)) for tau in (.04,.135))
 for i in range(0,len(pcm)-2*size+1,2*size):
  for channel in range(2):
   frame=pcm[i+channel:i+2*size:2]
   rms=math.sqrt(sum(x*x for x in frame)/len(frame))
   delta=rms-current[channel]
   current[channel]+=delta*(attack if delta>0 else release)
   levels.append(round(current[channel]*1000))
 assert len(levels)/(2*rate)>=end-first
 return dict(start=first+1/rate,rate=rate,levels=levels)

def times(lst):return [e['start_s'] for e in lst]
score={key:times(events) for key,events in d['synths'].items()}
score.update({k:times([e for e in d['tracks']['drums'] if e['hit']==k]) for k in ['tick','kick','snare_perc']})
# Use measured attacks where present. Keep the musical grid through drum breaks.
hits=[r['start_s'] for r in d['tracks']['drums'] if r['hit'] in ('kick','snare_perc','low_impact')]
def cut_time(beat):
 hit=min(hits,key=lambda t:abs(t-beat))
 return hit if abs(hit-beat)<.045 else beat
score['beats']=[cut_time(t) for t in d['grid']['beat_times_s']]
# Include the page swipes before and after each studio sequence.
score['meters']=[meter_track(score['beats'][a],score['beats'][b])
                 for a,b in [(77,160),(189,272),(333,384),(524,560)]]
score.update(modem=d['effects']['modem'],voice=d['vocals'],echo=times(d['vocal_fragments']),bass=times(d['tracks']['synth_bass']),slides=[e for e in d['synths']['drive'] if 'to_midi' in e],duration=d['duration_s'])
(web/'score.js').write_text('const score='+json.dumps(score,separators=(',',':'))+';\n',encoding='utf8')

# Local edition uses the original FLAC in place, without a server or a second copy.
def uri(path):
 return 'data:image/webp;base64,'+base64.b64encode(path.read_bytes()).decode()
html=(web/'index.html').read_text(encoding='utf8')
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+(web/'style.css').read_text()+'</style>')
html=html.replace('src="hitosu.webp"','src="'+uri(web/'hitosu.webp')+'"')
# Read the same sparse set of production sheets as the WebGL player.
manifest=(web/'story.js').read_text(encoding='utf8').split('const atlasKeys=',1)[1]
keys,_=json.JSONDecoder().raw_decode(manifest.lstrip())
art={key:uri(web/'art'/(key+'.webp')) for key in keys}
local='window.localArt='+json.dumps(art)+';window.localAudio='+json.dumps('../audio/'+source.name)+';'
html=html.replace('</head>','<script>'+local+'</script></head>')
for js in ['score','story','meters','lettering','film','breach','display','player']:
 html=html.replace(f'<script src="{js}.js"></script>','<script>'+(web/(js+'.js')).read_text(encoding='utf8')+'</script>')
(root/'build').mkdir(exist_ok=True)
(root/'build/INTERNET.html').write_text(html,encoding='utf8')
