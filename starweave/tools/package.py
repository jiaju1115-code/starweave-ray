"""Create allowlisted, independently extractable packages from fresh builds."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED

root=Path(__file__).resolve().parents[2]
game=root/'starweave'
out=root/'release'/'starweave'
qa=root/'output'/'starweave'
page=out/'小鳐织星.html'
version='1.3.0'
def encode(data):
    return (json.dumps(data,ensure_ascii=False,indent=2)+'\n').encode()
def archive(label,files):
    target=out/('小鳐织星-'+version+'-'+label+'.zip')
    with ZipFile(target,'w',ZIP_DEFLATED,compresslevel=9) as z:
        for name,path in sorted(files.items()):
            if isinstance(path,bytes):z.writestr(name,path)
            else:z.write(path,name)
    with ZipFile(target) as z:
        if z.testzip() or set(z.namelist())!=set(files):raise ValueError(target)
        for name,path in files.items():
            expected=path if isinstance(path,bytes) else path.read_bytes()
            if z.read(name)!=expected:raise ValueError(name)
    return target
def source():
    # Keep only the web build and test graph. The old platform CLI stays in the legacy project.
    package=json.loads((root/'package.json').read_text('utf-8'))
    lock=json.loads((root/'package-lock.json').read_text('utf-8'))
    deps={k:package['devDependencies'][k] for k in ('typescript','@types/node','tsx','esbuild')}
    entry={'name':'starweave-ray','version':version,'devDependencies':deps}
    selected={'':entry}
    def take(k):
        key='node_modules/'+k
        if key in selected:return
        selected[key]=item=lock['packages'][key]
        for part in ('dependencies','optionalDependencies'):
            for dep in item.get(part,{}):take(dep)
    for key in deps:take(key)
    commands={k:package['scripts'][k] for k in ['build','build:web','build:pages','build:windows','levels:star','test','test:star','typecheck','pack:star']}
    filelist={'package.json':encode(dict(entry,private=True,scripts=commands)),
        'package-lock.json':encode(dict(name=entry['name'],version=version,lockfileVersion=3,requires=True,packages=selected)),
        'README.md':game/'README.md','starweave/tsconfig.json':game/'tsconfig.json','starweave/README.md':game/'README.md'}
    for folder in ('src','tools','media','test','store'):
        for f in (game/folder).glob('*'):
            if f.name in ('sea.jpg','deep.jpg'):continue
            if f.is_file() and f.suffix in ('.png','.jpg','.mp3','.ts','.css','.json','.py','.ps1','.cjs','.cs','.md'):
                filelist[f.relative_to(root).as_posix()]=f
    return filelist

def bundle():
    files=[page,archive('离线网页',{'index.html':page}),archive('源码',source())]
    win=out/'Windows-x64'
    expected=['小鳐织星.exe','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll','WebView2Loader.dll','WebView2-LICENSE.txt','WebView2-NOTICE.txt']
    windows={k:win/k for k in expected}
    if page.read_bytes() not in windows['小鳐织星.exe'].read_bytes():raise ValueError('Rebuild the Windows package first')
    windows.update({'小鳐织星.html':page,'说明.md':game/'README.md'})
    files.append(archive('Windows-x64-待验证',windows))
    media={'图标.png':game/'store/icon.png','横版封面.jpg':game/'media/cover.jpg','竖版封面.jpg':game/'media/phone.jpg','方形封面.jpg':game/'media/square.jpg','介绍.md':game/'store/介绍.md'}
    for name in ['1280-home','1280-play','390-second','390-map','390-daily','390-trial','run-60','run-61','run-71','run-81','run-92','run-105','run-120','run-album','1280-prism','tide-menu','tide-mirror','tide-gate','tide-11','tide-31','tide-41','tide-60']:
        media['截图/'+name+'.jpg']=qa/(name+'.jpg')
    for name in ['1280-closet','390-closet','1280-song','song-1','song-11','song-21','song-31','song-41','song-51','song-last','song-gold','song-unlock','song-outfit']:
        media['截图/'+name+'.jpg']=qa/(name+'.jpg')
    clip=qa/'星歌与衣橱-实机演示.mp4'
    if clip.is_file():media[clip.name]=clip
    files.append(archive('宣传素材',media))
    check=[{'file':p.name,'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in files]
    (out/'manifest.json').write_bytes(encode(check))
    for info in check:print(info['file'],info['bytes'])
if __name__=='__main__':bundle()
