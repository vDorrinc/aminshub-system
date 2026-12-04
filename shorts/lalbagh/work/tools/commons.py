import json, sys, urllib.request, urllib.parse, os, re
UA = {'User-Agent': 'StoryFilmResearch/1.0 (educational video research)'}
def api(params):
    u = 'https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(dict(params, format='json'))
    return json.loads(urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read().decode())
def search(q, n=20):
    d = api({'action': 'query', 'generator': 'search', 'gsrsearch': q, 'gsrnamespace': 6, 'gsrlimit': n,
             'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata', 'iiurlwidth': 1600})
    out = []
    for p in d.get('query', {}).get('pages', {}).values():
        ii = p['imageinfo'][0]; m = ii.get('extmetadata', {})
        if not re.search(r'\.(jpe?g|png)$', p['title'], re.I): continue
        if ii['width'] < 900: continue
        lic = m.get('LicenseShortName', {}).get('value', '')
        art = re.sub('<[^>]+>', '', m.get('Artist', {}).get('value', ''))[:60]
        out.append(dict(title=p['title'], w=ii['width'], h=ii['height'], thumb=ii.get('thumburl'), lic=lic, artist=art, page=ii.get('descriptionurl')))
    return out
if __name__ == '__main__':
    res = {}
    for q in sys.argv[2:]:
        try: res[q] = search(q)
        except Exception as e: res[q] = str(e)
    json.dump(res, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for q, v in res.items(): print(q, len(v) if isinstance(v, list) else v)
