"""Import caption-matched commentary via the official Instagram API (stdlib only)."""
import datetime as dt
import json
import os
from pathlib import Path
import re
import urllib.error
import urllib.parse
import urllib.request

ROOT = Path(__file__).resolve().parents[1]
API = 'https://graph.instagram.com/v27.0'
RULES = [
 ('technology', ['ai','authenticity'], r'\b(ai|chatgpt|artificial intelligence)\b'),
 ('technology', ['computer science','identity'], r'\b(computer science|software engineer|womenintech|berkeley|coding)\b'),
 ('ambition', ['optimization','success'], r'\b(career|ambition|dreams|stable job|productive|optimization)\b'),
 ('ambition', ['identity','validation'], r'\b(competence|imposter|impostersyndrome|mediocre|validation|comparison)\b'),
 ('art', ['creativity','authenticity'], r'\b(creativity|creators|human-made art|filmmaking|art we|content creation)\b'),
 ('play', ['community','gaming'], r'\b(discord|league of legends|gaming|pc cafe)\b'),
 ('life', ['community','noticing'], r'\b(friendship|friendships|adultfriendship|adultfriendships|wonder|magic|presence)\b'),
 ('music', ['flute','soundtracks'], r'\b(flute|piano|soundtrack)\b'),
]
EXCLUDE = re.compile(r'\b(sunscreen|makeup|skincare|feng shui|owl city|ad|sponsored|giveaway)\b', re.I)
FILM = re.compile(r'\b(short film|documentary)\b|#shortfilm|#documentary', re.I)

def classify(caption):
    if EXCLUDE.search(caption) or FILM.search(caption):
        return None
    matches = [(territory,tags) for territory,tags,pattern in RULES if re.search(pattern, caption, re.I)]
    if not matches:
        return None
    return matches[0][0], list(dict.fromkeys(t for _,tags in matches for t in tags))[:4], list(dict.fromkeys(t for t,_ in matches))

def request(url, token=None):
    headers = {'User-Agent':'mareomni-portfolio-sync/1.0'}
    if token:
        headers['Authorization'] = 'Bearer '+token
    return urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30)

def main():
    token = os.environ.get('INSTAGRAM_ACCESS_TOKEN')
    if not token:
        raise RuntimeError('Set the INSTAGRAM_ACCESS_TOKEN repository secret before enabling sync.')
    with request(API+'/me?fields=user_id,username',token) as r:
        me = json.load(r)
    if me.get('username','').lower() != 'mareomni':
        raise RuntimeError('Connected account must be mareomni.')
    user = me.get('user_id') or me.get('id')
    params = {'fields':'id,caption,media_type,permalink,thumbnail_url,timestamp','limit':'100'}
    url = API+'/'+str(user)+'/media?'+urllib.parse.urlencode(params)
    media = []
    for _ in range(10):
        with request(url,token) as r:
            page = json.load(r)
        media.extend(page.get('data',[]))
        after = page.get('paging',{}).get('cursors',{}).get('after')
        if not page.get('paging',{}).get('next') or not after:
            break
        url = API+'/'+str(user)+'/media?'+urllib.parse.urlencode(dict(params,after=after))
    path = ROOT/'catalogue.js'
    data = json.loads(path.read_text().removeprefix('window.portfolioData = ').strip().removesuffix(';'))
    existing = {w['id'] for w in data['works']}
    names = {t['id']:t['name'] for t in data['topics']}
    additions = []
    for post in sorted(media,key=lambda p:p['timestamp'],reverse=True):
        match = re.fullmatch(r'https://(?:www\.)?instagram\.com/(?:reel|p)/([\w-]+)/?',post.get('permalink',''))
        if not match or post.get('media_type')!='VIDEO' or match[1] in existing:
            continue
        # Import only future posts; old content remains deliberately curated.
        if post['timestamp'][:10] <= '2026-12-13':
            continue
        caption = post.get('caption','').strip()
        classification = classify(caption)
        if not classification or not post.get('thumbnail_url'):
            continue
        primary,tags,territories = classification
        id = match[1]
        thumb_url = post['thumbnail_url']
        parsed = urllib.parse.urlsplit(thumb_url)
        if parsed.scheme!='https' or not (parsed.hostname or '').endswith(('.cdninstagram.com','.fbcdn.net')):
            raise RuntimeError('Unexpected Instagram thumbnail host.')
        with request(thumb_url) as r:
            if not r.headers.get('Content-Type','').startswith('image/'):
                raise RuntimeError('Thumbnail was not an image.')
            thumb = r.read(5_000_001)
        if len(thumb)>5_000_000:
            raise RuntimeError('Thumbnail exceeds size limit.')
        (ROOT/'assets'/('ig-'+id+'.jpg')).write_bytes(thumb)
        date = dt.datetime.fromisoformat(post['timestamp'].replace('Z','+00:00'))
        title = next((line.strip() for line in caption.splitlines() if line.strip() and not line.lstrip().startswith('#')), '')
        if not title:
            continue
        additions.append({'id':id,'title':title[:180],'date':date.strftime('%b %d, %Y').replace(' 0',' '),'primary':primary,'tags':[{'id':t,'name':names[t]} for t in tags],'territories':territories,'medium':'commentary','source':'instagram','url':post['permalink'],'img':'ig-'+id,'format':'Talking head · Instagram','description':caption[:2000],'importedBy':'instagram-api'})
        existing.add(id)
    if additions:
        # Leave film arrays and existing content untouched.
        insertion = next((i for i,w in enumerate(data['works']) if w['medium']!='films'),len(data['works']))
        data['works'][insertion:insertion] = additions
        path.write_text('window.portfolioData = '+json.dumps(data,ensure_ascii=False,indent=2)+';\n')
    print('Imported',len(additions),'caption-matched videos.')

if __name__=='__main__':
    try:
        main()
    except urllib.error.HTTPError as error:
        raise SystemExit('Instagram API request failed (HTTP '+str(error.code)+'). Check account permission and token expiry.') from None
