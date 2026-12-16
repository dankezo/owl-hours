"""Create an unpackable MV3 extension from local assets."""
from pathlib import Path
import zipfile, json, shutil, tempfile
root=Path(__file__).resolve().parents[1]
web=root/'docs'
out=web/'downloads'/'owl-hours-extension.zip'
out.parent.mkdir(exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    files=Path(tmp)/'package'
    shutil.copytree(web,files,ignore=shutil.ignore_patterns('downloads','sw.js','app.webmanifest','.nojekyll'))
    for name in ('manifest.json','background.js'):
        shutil.copyfile(root/'extension'/name,files/name)
    html=files/'index.html'
    html.write_text(html.read_text('utf8').replace('<link rel="manifest" href="./app.webmanifest">',''),'utf8')
    manifest=json.loads((files/'manifest.json').read_text('utf8'))
    assert manifest['manifest_version']==3
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as archive:
        for path in sorted(files.rglob('*')):
            if path.is_file(): archive.write(path,path.relative_to(files).as_posix())
with zipfile.ZipFile(out) as archive:
    assert archive.testzip() is None
    assert all(p in archive.namelist() for p in manifest['icons'].values())
print(out)
