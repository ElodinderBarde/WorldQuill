import os, re, sys
# Lists wiki links in a folder that point to no note of the folder.
os.chdir(sys.argv[1])
names, links = set(), []
for d, _, fs in os.walk('.'):
    for f in fs:
        names.add(f[:-3])
        t = open(os.path.join(d, f), encoding='utf8').read()
        links += [(f, re.split(r'[|\\]', l)[0]) for l in re.findall(r'\[\[([^\]]+)\]\]', t)]
print('links', len(links), 'broken', [(f, l) for f, l in links if l not in names])
