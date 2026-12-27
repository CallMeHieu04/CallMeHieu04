import fs from 'node:fs'
import sharp from 'sharp'
import subset from 'subset-font'
import * as icons from 'simple-icons'
import {createHash} from 'node:crypto'
const read=p=>JSON.parse(fs.readFileSync(p)), c=read('profile/config.json'), path='profile/data/github.json',sample=!fs.existsSync(path)
const d=sample?{stats:[130,20,10,4,12],langs:{JavaScript:47,Python:31,TypeScript:18,CSS:4},days:Array.from({length:365},(_,i)=>[new Date(Date.UTC(2025,0,i+1)).toISOString().slice(0,10),i%13<5?i%5+1:0])}:read(path)
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2')
const mask=Buffer.from('<svg width="146" height="146"><path fill="white" d="M38 146L45 112 50 99 53 88Q25 40 49 25Q88 -1 100 36L105 52 111 64 108 68 109 78Q109 89 99 89L93 103 111 125 115 146Z"/></svg>')
const face=await sharp('profile/avatar.jpg').extract({left:53,top:132,width:146,height:146}).composite([{input:mask,blend:'dest-in'}]).png().toBuffer()
const px=await sharp(face).resize(40,40).ensureAlpha().raw().toBuffer()
const glyph={M:[17,27,21,21,17,17,17],I:[31,4,4,4,4,4,31],N:[17,25,25,21,19,19,17],H:[17,17,17,31,17,17,17],E:[31,16,16,30,16,16,31],U:[17,17,17,17,17,17,14]}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const rect=(x,y,w,h,b,r=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${b}"/>`
const anim=(s,t=0,k='pop')=>`<g class="${k}" style="animation-delay:${t.toFixed(2)}s">${s}</g>`
const icon=(name,x,y,w,col)=>{
 const p=name==='Node.js'?'M12 1 22 6.5V17.5L12 23 2 17.5V6.5ZM12 3 4 7.5V16.5L12 21 20 16.5V7.5ZM7 17V7H9L15 14V7H17V17H15L9 10V17Z':icons['si'+name.toLowerCase().replace(/[^a-z0-9]/g,'').replace(/^./,a=>a.toUpperCase())]?.path
 return `<g transform="translate(${x} ${y}) scale(${w/24})" fill="${col}">`+(p?`<path fill-rule="evenodd" d="${p}"/>`:`<path d="M4 2H15L20 7V22H4Z M8 11H16 M8 15H16 M8 19H12" fill="none" stroke="${col}" stroke-width="2"/>`)+'</g>'
}
const cards=[],themes=['dark','light']
fs.mkdirSync('profile/cards',{recursive:true})
for(const mode of themes){
 const dark=mode==='dark'
 const [bg,edge,fg,muted,...q]=(dark?'140A0B 2E1A1C FBF3EC A98F8B 24100F 5A0D12 9A1218 E1141A FF5A5E':'FBF3EC EAD3CC 1E0B0C 7A5E5A F1E2DD F7C6BF F08A80 E1141A 9A0B10').split(' ').map(v=>'#'+v)
 const red=q[4],txt=(x,y,v,z=24,color=fg,a='start')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" fill="${color}">${esc(v)}</text>`
 const title=(n,t)=>txt(36,53,n,23,red)+txt(91,53,t,26)
 async function save(id,w,h,s,alt,url='',size=100){
 const letters=[...new Set(s.replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&gt;','>'))].sort().join('')
 const f=await subset(font,letters,{targetFormat:'woff2'})
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><title>${esc(alt)}</title><style>
 @font-face{font-family:J;src:url(data:font/woff2;base64,${f.toString('base64')}) format('woff2');font-weight:700}
 text{font-family:J,monospace;font-weight:700}
 @media(prefers-reduced-motion:no-preference){
 .pop,.flip,.fall,.shine,.draw{transform-box:fill-box;transform-origin:center;animation:pop 12s infinite both}
 .fall{animation-name:fall}.flip{animation-name:flip}.shine{animation-name:shine}.draw{animation-name:draw;transform-origin:top}
 @keyframes pop{0%,99%,100%{opacity:0;transform:scale(.2)}4%,95%{opacity:1;transform:scale(1)}}
 @keyframes draw{0%,100%{transform:scaleY(0)}12%,96%{transform:scaleY(1)}}
 @keyframes flip{0%,100%{opacity:0;transform:scaleX(0)}5%,95%{opacity:1;transform:scaleX(1)}}
 @keyframes fall{0%,100%{opacity:0;transform:translateY(-42px)}4%,96%{opacity:1;transform:translateY(0)}}
 @keyframes shine{0%,100%{opacity:0}4%,18%,96%{opacity:1}12%{opacity:1;filter:brightness(1.7)}}}
 </style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="26" fill="${bg}" stroke="${edge}" stroke-width="2"/>${s}</svg>`
 fs.writeFileSync('profile/cards/'+id+'-'+mode+'.svg',svg)
 if(dark)cards.push({id,alt,url,size})
 }
 let s=''
 const tones=(dark?'3c1014 681217 991116 c52328 e44449 ff7773 ffb1a0':'62080d 940b11 bb171a e33536 f56560 fa938b f8bfb3').split(' ')
 for(let i=0;i<1600;i++){
 const x=i%40,y=Math.floor(i/40),v=px[i*4]*.3+px[i*4+1]*.6+px[i*4+2]*.1
 const level=Math.max(0,Math.min(6,Math.floor((v-8)/30)))
 s+=anim(rect(32+x*9,31+y*9,8,8,px[i*4+3]>125?'#'+tones[dark?6-level:level]:q[0],1.7),(x+y)*.016)
 }
 s+=txt(455,83,'@'+c.user,26,red)
 let col=0
 for(const ch of c.name){
 for(let i=0;i<(ch===' '?2:6);i++,col++)for(let j=0;j<7;j++){
 const x=455+col*15.5,y=128+j*15.5,on=i<5&&(glyph[ch]?.[j]&(16>>i))
 s+=rect(x,y,13,13,q[(col*37+j*17+col*j*9)%13<2?1:0])
 if(on)s+=anim(rect(x,y,13,13,red),.15+col*.028,'shine')
 }}
 s+=txt(455,302,c.role,34)+txt(455,357,c.location||'github.com/'+c.user,24,muted)
 await save('header',1280,420,s,c.full+' | '+c.role)
 s=title('01','git log --graph')+txt(1235,53,'ABOUT ME',22,muted,'end')+anim(rect(62,106,4,190,q[3]),0,'draw')
 s+=anim(`<path d="M64 107 Q64 130 90 142 T116 172 V216 Q116 244 90 256 T64 296" fill="none" stroke="${q[2]}" stroke-width="4"/>`,.1,'draw')
 c.about.forEach(([date,msg],i)=>{
 const y=116+i*63,hash=createHash('sha1').update(msg).digest('hex').slice(0,7)
 s+=anim(rect(i===1||i===2?107:55,y-16,18,18,red)+txt(159,y,hash,22,red)+txt(280,y,msg,22)+txt(1230,y,date,21,muted,'end')+(i?'':txt(930,y,'(HEAD -> main)',18,red)),i*.34)
 })
 await save('about',1280,345,s,c.about.map(a=>a[1]).join(' / '))
 s=title('02','Tech stack')
 c.stack.forEach((n,i)=>{
 const x=36+(i%8)*152,y=82+Math.floor(i/8)*149
 s+=anim(rect(x,y,139,137,q[0],18)+icon(n,x+43,y+22,53,red)+txt(x+69.5,y+110,n,n.length>10?16:18,fg,'middle'),i*.085,'flip')
 })
 await save('stack',1280,400,s,c.stack.join(', '))
 const badge=w=>sample?txt(w-30,51,'Sample data',19,muted,'end'):''
 s=title('03','GitHub stats')+badge(630)
 const labels=['Commits','PRs','Issues','Stars','Repos']
 d.stats.forEach((n,i)=>{
 const x=83+i*116,h=Math.round(10*Math.log1p(n)/Math.log1p(Math.max(1,...d.stats)))
 for(let j=0;j<h;j++)for(let k=0;k<4;k++)s+=anim(rect(x-36+k*19,287-j*19,16,16,q[1+Math.floor(j/3)]),i*.14+(h-j)*.06+k*.035,'fall')
 s+=txt(x,284-h*19,n,25,fg,'middle')+txt(x,342,labels[i],20,muted,'middle')
 })
 await save('stats',630,380,s,labels.map((l,i)=>l+' '+d.stats[i]).join(', ')+(sample?' Sample data':''),'',49)
 s=title('04','Languages')+badge(630)
 let ls=Object.entries(d.langs).sort((a,b)=>b[1]-a[1])
 if(ls.length>5)ls=[...ls.slice(0,4),['Other',ls.slice(4).reduce((a,b)=>a+b[1],0)]]
 const total=ls.reduce((a,b)=>a+b[1],0)
 let sum=0,idx=0
 ls.forEach(([name,n],i)=>{
 sum+=n
 const end=Math.round(sum*100/total),color=[red,q[3],q[2],q[1],muted][i],y=121+i*50
 s+=rect(331,y-17,18,18,color)+txt(363,y,name,19)+txt(595,y,(end-idx)+'%',20,fg,'end')
 for(;idx<end;idx++)s+=anim(rect(38+idx%10*26,86+Math.floor(idx/10)*26,22,22,color,4),idx*.015)
 })
 await save('languages',630,380,s,'Code by language: '+ls.map(a=>a[0]).join(', ')+(sample?' Sample data':''),'',49)
 const days=d.days,offset=new Date(days[0][0]).getUTCDay()
 let best=0,last=-1,run=0,count=0
 days.forEach(([,n],i)=>{count+=n;run=n?run+1:0;if(run>best){best=run;last=i}})
 if(!run&&days.at(-1)[1]===0)for(let i=days.length-2;i>=0&&days[i][1];i--)run++
 s=title('05','Contribution streak')+badge(1280)
 days.forEach(([date,n],i)=>{
 const x=39+Math.floor((i+offset)/7)*16,y=108+(i+offset)%7*16
 if(date.endsWith('-01')&&i<days.length-17)s+=txt(x,93,new Date(date).toLocaleString('en-US',{month:'short',timeZone:'UTC'}),16,muted)
 const hot=i<=last&&i>last-best
 s+=anim(rect(x,y,13,13,q[n?Math.min(4,1+Math.floor(Math.log2(n))):0]),i*.003)
 if(hot)s+=anim(rect(x,y,13,13,red),1.15+(i-last+best)*Math.min(.15,1.5/best),'shine')
 })
 s+=txt(40,264,days[0][0]+'  /  '+days.at(-1)[0],20,muted)
 ;[['Contributions',count],['Current streak',run+'d'],['Longest streak',best+'d']].forEach(([l,n],i)=>{s+=txt(935,108+i*54,l,22,muted)+txt(1236,108+i*54,n,29,red,'end')})
 if(best)s+=txt(1236,264,days[last-best+1][0]+' - '+days[last][0],19,fg,'end')
 await save('streak',1280,302,s,`${count} contributions / ${run} current / ${best} longest`+(sample?' Sample data':''))
 await save('projects',1280,84,title('06','Selected projects')+anim(txt(1240,53,'04 REPOS',20,muted,'end')),'Selected projects')
 for(const [i,[repo,desc,lang,...tags]] of c.projects.entries()){
 const rows=['']
 for(const w of desc.split(' ')){if(rows.at(-1).length+w.length>41)rows.push('');rows[rows.length-1]+=(rows.at(-1)?' ':'')+w}
 s=anim(txt(33,56,repo,27)+txt(592,56,'/0'+(i+1),22,red,'end'),.12*i)
 rows.forEach((l,j)=>s+=anim(txt(33,107+31*j,l,21,muted),.3+j*.12))
 s+=anim(`<circle cx="42" cy="193" r="8" fill="${red}"/>`+txt(61,200,lang,19),.6)
 let x=229
 tags.forEach((t,j)=>{let w=t.length*12+31;s+=anim(rect(x,172,w,39,q[0],9)+txt(x+w/2,198,t,18,fg,'middle'),.7+j*.12);x+=w+12})
 await save('project'+i,630,242,s,repo+' | '+desc,'https://github.com/'+c.user+'/'+repo,49)
 }
 for(const [i,[label,url,logo]] of c.links.entries())await save('link'+i,296,90,anim(icon(logo,32,26,37,red)+txt(90,54,label,25),i*.18,'flip'),label,url,23)
 s=txt(37,56,'$ git push origin main',25)+anim(txt(1238,56,'Everything up-to-date',23,red,'end'),1.7)
 for(let i=0;i<55;i++)s+=anim(rect(38+22*i,85,18,18,q[i%8===0?3:4]),i*.029)
 await save('footer',1280,138,s,'git push origin main / Everything up-to-date')
}
function layout(mode){
 let out='',used=0
 for(const {id,alt,url,size} of cards){
 const src='profile/cards/'+id+'-'
 const img=`<img width="${size}%" alt="${esc(alt)}" src="./${src}${mode||'light'}.svg">`
 const pic=mode?img:`<picture><source media="(prefers-color-scheme: dark)" srcset="./${src}dark.svg">${img}</picture>`
 if(!used)out+='<p align="center">'
 out+=(url?`<a href="${esc(url)}">${pic}</a>`:pic)
 used+=size
 if(used>=92){out+='</p>\n\n';used=0}else out+=' '
 }
 return out
}
fs.writeFileSync('README.md',layout('').trim()+'\n')
fs.writeFileSync('preview.html','<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Phan Minh Hiếu · GitHub</title><style>body{margin:0}section{padding:22px 1vw}section:first-child{background:#0d1117}p{max-width:848px;margin:9px auto;font-size:10px}img{vertical-align:middle}</style>'+themes.map(m=>'<section>'+layout(m)+'</section>').join(''))



