"""Copies the tokens from the Tokenizers folder into the frontend again (after a change of an image).

Usage (from the repository root): python tools/update_tokens.py
Needs ImageMagick (magick) for PNG -> WebP. A new file name becomes a key (lower case, umlauts as ae/oe/ue);
the script names keys that are not yet in buildingFlagCatalog.js or npcSymbols.js: add a line there.
"""
import os
import re
import subprocess
import sys

SOURCE = r'C:\Users\roberto.marchese\Pictures\Privat\realmquill\Token\Tokenizers'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FRONT = os.path.join(ROOT, 'frontend')
SHOPS = os.path.join(FRONT, 'public', 'Flags', 'Shops')
MAP = os.path.join(FRONT, 'public', 'Flags', 'Map')
NPC = os.path.join(FRONT, 'src', 'slices', 'npc', 'ui', 'flag', 'media')
CATALOG = os.path.join(FRONT, 'src', 'slices', 'world', 'usecase', 'buildingFlagCatalog.js')
SYMBOLS = os.path.join(FRONT, 'src', 'slices', 'npc', 'usecase', 'npcSymbols.js')

# File names whose key differs from the name (see COMMIT_154).
KEYS = {
    'Bäcker': 'baeckerei', 'Juvelier': 'juwelier', 'Metzger': 'metzgerei', 'Schusterr': 'schuster',
    'Tattowierer': 'taetowierer', 'Tinterei': 'tinteei', 'Truher': 'truhe', 'token_1': 'waffenschmied',
    'Battleground': 'battlemap', 'Romantische-Verbindung': 'romanze', 'Presentgiver': 'geschenkgeber',
    'Ghost': 'geist', 'Catr': 'katze', 'spy': 'spion', 'cards': 'spielkarte', 'rip': 'grab', 'Star': 'stern',
    'bulb': 'idee', 'QuestInformation': 'quest_hinweis', 'brewer': 'alchemist', 'dice': 'gluecksspieler',
    'maps': 'schatzkarte', 'ways': 'reise', 'star2': 'sternenbanner', 'banner2': 'wolfsbanner',
    '\u00a8banner': 'kleeblattbanner', 'Assassin': 'attentaeter', 'Chest': 'schatz', 'Gate': 'portal',
    'People-in-danger': 'person_in_not', 'Slipknot': 'galgen', 'voodoo': 'fluch',
}
SPECIAL_LABELS = {'attentaeter': 'Attentäter', 'schatz': 'Schatz', 'portal': 'Portal',
                  'person_in_not': 'Person in Not', 'galgen': 'Galgen', 'fluch': 'Fluch'}
PURPLE, CREAM = '#3d2466', '#f3e6c8'


def key_of(name):
    if name in KEYS:
        return KEYS[name]
    key = name.lower().translate(str.maketrans({'ä': 'ae', 'ö': 'oe', 'ü': 'ue', 'ß': 'ss', '-': '_', ' ': '_'}))
    return re.sub(r'[^a-z_]', '', key)


def webp(source, target):
    subprocess.run(['magick', source, '-strip', '-quality', '88', target], check=True)


def framed(svg_text, label):
    """Icon in the purple ring of the special symbols (like public/Flags/Map/quest.svg)."""
    root = re.search(r'<svg\b[^>]*>', svg_text).group(0)
    view_box = re.search(r'viewBox="([^"]+)"', root).group(1)
    inner = re.sub(r'<!--.*?-->', '', svg_text[svg_text.index(root) + len(root):svg_text.rindex('</svg>')], flags=re.S)
    for color, new in (('#000000|#000|black', CREAM), ('#ffffff|#fff|white', PURPLE)):
        inner = re.sub(rf'(fill|stroke)="(?:{color})"', rf'\1="{new}"', inner, flags=re.I)
        inner = re.sub(rf'(fill|stroke):\s*(?:{color})\b', rf'\1:{new}', inner, flags=re.I)
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="{label}">\n'
            f'  <circle cx="32" cy="32" r="30" fill="{PURPLE}" stroke="#b48cff" stroke-width="3"/>\n'
            f'  <circle cx="32" cy="32" r="25.5" fill="none" stroke="#b48cff" stroke-opacity="0.45" stroke-width="1"/>\n'
            f'  <svg x="17" y="17" width="30" height="30" viewBox="{view_box}" fill="{CREAM}">{inner}</svg>\n</svg>\n')


def files(folder):
    path = os.path.join(SOURCE, folder)
    return [(os.path.join(path, f), *os.path.splitext(f)) for f in sorted(os.listdir(path))
            if os.path.isfile(os.path.join(path, f))]


def main():
    known = open(CATALOG, encoding='utf-8').read() + open(SYMBOLS, encoding='utf-8').read()
    keys = []
    for path, name, _ in files('Shops'):
        keys.append(key_of(name))
        webp(path, os.path.join(SHOPS, keys[-1] + '.webp'))
    for path, name, _ in files('Locations'):
        keys.append(key_of(name))
        webp(path, os.path.join(MAP, keys[-1] + '.webp'))
    for path, name, ext in files('MapMaker Special tokens'):
        keys.append(key_of(name))
        text = open(path, encoding='utf-8', errors='replace').read()
        label = SPECIAL_LABELS.get(keys[-1], name)
        open(os.path.join(MAP, keys[-1] + '.svg'), 'w', encoding='utf-8').write(framed(text, label))
    for path, name, ext in files('NPC'):
        keys.append(key_of(name))
        target = os.path.join(NPC, keys[-1] + ('.svg' if ext.lower() == '.svg' else '.webp'))
        if ext.lower() == '.svg':
            open(target, 'wb').write(open(path, 'rb').read())
        else:
            webp(path, target)
    missing = [key for key in keys if f"'{key}'" not in known]
    print(f'{len(keys)} Tokens aktualisiert.')
    if missing:
        print('Neu, noch ohne Zeile in buildingFlagCatalog.js / npcSymbols.js (+ symbols.js, EnumSymbol.java):')
        print('  ' + ', '.join(missing))
    return 0


if __name__ == '__main__':
    sys.exit(main())
