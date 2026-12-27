const fs=require('node:fs'),path=require('node:path'),esbuild=require('esbuild')
const root=path.resolve(__dirname,'..'),dir=path.join(root,'media')
const out=path.resolve(root,'../release/starweave')
fs.mkdirSync(out,{recursive:true})
const media={}
for(const f of fs.readdirSync(dir).sort()){
  if(['sea.jpg','deep.jpg'].includes(f))continue // Retired 1.0 scenery
  const ext=path.extname(f),type={'.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg'}[ext]
  if(!type)throw new Error('Unexpected file '+f)
  media[path.basename(f,ext)]='data:'+type+';base64,'+fs.readFileSync(path.join(dir,f)).toString('base64')
}
const style=fs.readFileSync(path.join(root,'src/style.css'),'utf8').replace(/@(cover|phone|square)\b/g,(_,id)=>{
  const v=media[id];if(!v)throw Error(id)
  delete media[id]
  return '"'+v+'"'
})
const js=esbuild.buildSync({entryPoints:[path.join(root,'src/main.ts')],format:'iife',target:'es2020',bundle:true,write:false,minify:true,legalComments:'none'}).outputFiles[0].text
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>小鳐织星</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; media-src data:; img-src data:; base-uri 'none'; form-action 'none'">
<link rel="icon" type="image/png" href="${media.favicon}">
<style>${style}</style></head><body><div id="bg"></div><div id="water"></div>
<div id="root"></div><div id="motes"></div><div id="toast" hidden role="status"></div>
<dialog id="modal" aria-label="游戏菜单"></dialog><script>const GAME_MEDIA=${JSON.stringify(media)};${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`
fs.writeFileSync(path.join(out,'小鳐织星.html'),html)
console.log('Offline HTML:',Buffer.byteLength(html),'bytes')
