const fs=require('fs'),read=f=>fs.readFileSync(f,'utf8'),uri=(f,t='image/webp')=>'data:'+t+';base64,'+fs.readFileSync(f).toString('base64')
let fonts='',licenses=''
for(let [name,f,w] of [['C','cormorant-garamond',400],['M','manrope',500]]){
 let p='node_modules/@fontsource/'+f+'/'
 licenses+=read(p+'LICENSE')+'\n'
 for(let lang of ['latin','cyrillic'])fonts+='@font-face{font-family:'+name+';font-display:swap;src:url('+uri(p+'files/'+f+'-'+lang+'-'+w+'-normal.woff2','font/woff2')+');unicode-range:'+(lang=='latin'?'U+0000-03FF,U+2000-2FFF':'U+0400-052F')+'}'
}
const icons={arrow:'M5 19 19 5M5 5h14v14',down:'M12 2v20m-7-7 7 7 7-7',pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',phone:'M6 3H4Q2 3 3 8q3 10 13 13 5 1 5-1v-4l-5-2-2 2q-4-2-6-6l2-2-2-5Z',close:'M5 5l14 14M19 5 5 19',menu:'M1 8h22M1 16h22'}
let html=read('page.html').replace('@style',fonts+read('style.css')+read('motion.css')).replace('@motion',()=>read('motion.js')).replace('@hero',uri('hero.webp')).replace('@spa',uri('spa.webp')).replace(/@icon-(\w+)/g,(_,n)=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[n]+'"/></svg>').replaceAll('@vk','https://vk.ru/beautystudiya_granat').replaceAll('@map','https://yandex.ru/maps/?text='+encodeURIComponent('Старый Оскол, микрорайон Королёва, 1А')).replace('</html>','<!--'+licenses.replaceAll('--','—')+'--></html>')
fs.writeFileSync('index.html',html)

