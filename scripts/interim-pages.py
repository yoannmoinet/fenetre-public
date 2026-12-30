# Builds standalone copies of the Astro privacy, changelog and support pages for the old site on master,
# until the redesign is deployed. Delete this script once the Astro site is live.
# Usage: yarn build && git worktree add /tmp/fp-master master && python3 scripts/interim-pages.py dist /tmp/fp-master
import os, re, shutil, sys

dist, dst = sys.argv[1], sys.argv[2]
src_public = os.path.join(os.path.dirname(os.path.abspath(dist)), 'public')
LIVE = {'/privacy/', '/changelog/', '/support/'}

for page in ['privacy', 'changelog', 'support']:
    h = open(f'{dist}/{page}/index.html').read()
    # Jekyll (legacy Pages build) skips folders starting with "_", so inline Astro's CSS.
    for href in re.findall(r'<link rel="stylesheet" href="(/_astro/[^"]+\.css)">', h):
        h = h.replace(f'<link rel="stylesheet" href="{href}">', f'<style>{open(dist + href).read()}</style>')
    assert '/_astro/' not in h, page
    # Only pages that exist on the old site keep their links.
    h = re.sub(r'<nav aria-label="Main"[^>]*>.*?</nav>', '', h, flags=re.S)
    h = re.sub(r'<a href="(/[^"]*)"[^>]*>[^<]*</a>', lambda m: m.group(0) if m.group(1) in LIVE or m.group(1) == '/' else '', h)
    h = h.replace('</head>', '<style>.site-header .get{margin-left:auto}</style></head>', 1)
    if page == 'privacy':
        old = 'The video on the home page is served from this site.'
        assert old in h
        h = h.replace(old, 'The home page embeds demo videos from YouTube in privacy-enhanced mode; YouTube’s privacy policy applies when you play one.')
    bad = [u for u in re.findall(r'href="(/[^"#]*)', h) if u not in LIVE | {'/'} and not u.startswith(('/fonts/', '/media/'))]
    assert not bad, (page, bad)
    os.makedirs(f'{dst}/{page}', exist_ok=True)
    open(f'{dst}/{page}/index.html', 'w').write(h)

for sub, files in [('fonts', os.listdir(f'{src_public}/fonts')), ('media', ['favicon-32.png', 'apple-touch-icon.png', 'icon-128.png', 'social.jpg'])]:
    os.makedirs(f'{dst}/{sub}', exist_ok=True)
    for f in files:
        shutil.copy(f'{src_public}/{sub}/{f}', f'{dst}/{sub}/')
print('ok')
