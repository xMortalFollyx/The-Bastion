"""Starts the next update. Run from the repository root:

  python3 tools/release.py 1.3.2 "First change" "Second change"

Sets the version in mod.json and adds a numbered entry to CHANGELOG.md. The title screen reads its number from mod.json."""
import datetime, pathlib, re, sys
if len(sys.argv) < 3 or not re.fullmatch(r'\d+\.\d+\.\d+', sys.argv[1]): sys.exit(__doc__)
version, changes = sys.argv[1], sys.argv[2:]
info, log = pathlib.Path('thebastion.mod/mod.json'), pathlib.Path('thebastion.mod/CHANGELOG.md')
text, history = info.read_text(), log.read_text()
old = re.search(r'"version": "([\d.]+)"', text)[1]
if [*map(int, version.split('.'))] <= [*map(int, old.split('.'))]: sys.exit(f'{version} is not newer than {old}')
number = int(re.search(r'^## Update (\d+)', history, re.M)[1]) + 1
entry = f'## Update {number}: version {version} ({datetime.date.today()})\n\n' + ''.join(f'- {c}\n' for c in changes) + '\n'
info.write_text(text.replace(f'"version": "{old}"', f'"version": "{version}"'))
log.write_text(history.replace('## Update', entry + '## Update', 1))
print(f'Update {number}: {old} -> {version}')
