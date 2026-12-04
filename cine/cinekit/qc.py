"""cinekit.qc — final render validation.  python -m cinekit.qc final.mp4 [expected_w expected_h fps]
Checks: resolution/fps/codec, duration A/V match, black frames, frozen stretches, loudness/true peak,
and writes a contact sheet (1 frame / second) next to the video for a visual pass."""
import json, os, re, subprocess, sys

def probe(p):
    j = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', p], capture_output=True, text=True).stdout)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video'); a = next((s for s in j['streams'] if s['codec_type'] == 'audio'), None)
    return j, v, a

def run(p, W=1920, H=1080, fps=30):
    j, v, a = probe(p); rep = {}
    rep['video'] = dict(w=v['width'], h=v['height'], fps=v['r_frame_rate'], codec=v['codec_name'], pix=v['pix_fmt'], dur=float(v.get('duration', j['format']['duration'])))
    rep['audio'] = dict(codec=a['codec_name'], sr=a['sample_rate'], ch=a['channels'], dur=float(a.get('duration', 0))) if a else None
    rep['format_ok'] = v['width'] == W and v['height'] == H and v['r_frame_rate'] in (f'{fps}/1',)
    rep['av_drift_s'] = round(abs(rep['video']['dur'] - (rep['audio'] or {}).get('dur', 0)), 3) if a else None
    t = subprocess.run(['ffmpeg', '-hide_banner', '-i', p, '-vf', 'blackdetect=d=0.08:pix_th=0.06,freezedetect=n=0.002:d=1.2', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    rep['black'] = re.findall(r'black_start:([\d.]+) black_end:([\d.]+)', t)
    rep['freeze'] = re.findall(r'freeze_start: ([\d.]+)', t)
    s = t[t.rindex('Summary'):] if 'Summary' in t else ''
    if s: rep['loudness'] = dict(I=float(s.split('I:')[1].split()[0]), LRA=float(s.split('LRA:')[1].split()[0]), TP=float(s.split('Peak:')[1].split()[0]))
    sheet = os.path.splitext(p)[0] + '_sheet.jpg'
    cols = 6; n = int(rep['video']['dur']) + 1; rows = (n + cols - 1) // cols
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-vf', f'fps=1,scale=480:-1,tile={cols}x{rows}:padding=6:color=black', '-frames:v', '1', '-q:v', '3', sheet], check=True)
    rep['sheet'] = sheet
    issues = []
    if not rep['format_ok']: issues.append('format mismatch')
    if rep['black']: issues.append(f"black frames {rep['black']}")
    if rep['av_drift_s'] and rep['av_drift_s'] > 0.1: issues.append('A/V duration drift')
    if 'loudness' in rep and (abs(rep['loudness']['I'] + 14) > 1 or rep['loudness']['TP'] > -0.9): issues.append('loudness off target')
    rep['issues'] = issues
    return rep

if __name__ == '__main__':
    a = sys.argv[1:]; print(json.dumps(run(a[0], *(int(x) for x in a[1:4])) if len(a) > 1 else run(a[0]), indent=1))
