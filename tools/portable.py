"""Optional packaging step. Prebuilt PLAY_BUHAY.html is included. Run from project root with esbuild in PATH."""
from pathlib import Path
from base64 import b64encode
import json,re,subprocess
html=Path('index.html').read_text()
def encode(p):return b64encode(p.read_bytes()).decode('ascii')
def inline_css(src):
 def asset(m):
  if m[1].endswith('.ttf'):return 'url(data:font/ttf;base64,'+encode(Path(m[1]))+')'
  return 'var(--picture-'+Path(m[1]).stem+')'
 s=Path(src).read_text()
 return re.sub(r'url\(\s*["\']?\.\./(assets/[^"\'\s)]+)["\']?\s*\)',asset,s)
styles='\n'.join(inline_css(f) for f in re.findall(r'<link rel="stylesheet" href="(.*?)">',html))
html=re.sub(r'<link rel="[^"\n]+" href=".*?">\s*','',html).replace('</head>','<style>\n'+styles+'\n</style></head>')
images={p.stem:encode(p) for p in sorted(Path('assets/art').glob('*.png'))}
code=subprocess.check_output(['esbuild','js/main.js','--bundle','--log-level=error','--format=iife','--target=es2020','--charset=utf8','--legal-comments=none','--minify-whitespace']).decode('utf-8')
script='''<script>
// Direct-launch edition. The modular sources, images and fonts are also provided separately.
window.__portable=true;
(()=>{const src='''+json.dumps(images,separators=(',',':'))+''';
const files={};
for(const [k,x] of Object.entries(src)){
 let path='data:image/png;base64,'+x;
 // Using object URLs for the thumbnails avoids reparsing several MB on every panel change.
 if(location.protocol==='file:'||location.protocol==='http:'||location.protocol==='https:'){
  try{const bin=atob(x),u=new Uint8Array(bin.length);for(let i=0;i<u.length;i++)u[i]=bin.charCodeAt(i);path=URL.createObjectURL(new Blob([u],{type:'image/png'}));}catch{}
 }
 files[k]=path;
 if(k==='faces'||k==='title')document.documentElement.style.setProperty('--picture-'+k,'url("'+path+'")');
}
window.__buhayAsset=k=>files[k];})();
'''+code.replace('</script','<\\/script')+'\n</script>'
html=html.replace('<script type="module" src="js/main.js"></script>',script)
Path('PLAY_BUHAY.html').write_text(html)
