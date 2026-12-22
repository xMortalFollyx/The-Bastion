"""Zips the mod with its version in the file name, such as thebastion-v1.3.1.zip.
Run from the repository root:  python3 tools/pack.py [output folder]
The folder inside stays thebastion.mod, because the game only loads the mod under that name."""
import json, pathlib, sys, zipfile
mod = pathlib.Path('thebastion.mod'); version = json.loads((mod / 'mod.json').read_text())['version']
if f'version {version} ' not in (mod / 'CHANGELOG.md').read_text(): sys.exit(f'CHANGELOG.md has no entry for {version}')
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.') / f'thebastion-v{version}.zip'
with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
    for f in sorted(mod.rglob('*')):
        if f.is_file(): z.write(f, f.as_posix())
print(out)
