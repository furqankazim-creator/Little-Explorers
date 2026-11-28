const fs=require('node:fs'),path=require('node:path');const {stripTypeScriptTypes}=require('node:module');const root=path.resolve(__dirname,'..');
function source(file){return stripTypeScriptTypes(fs.readFileSync(path.join(root,file),'utf8')).replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,'');}
const {ITEMS}=new Function('require',source('src/data.ts')+';return {ITEMS};')(()=>1);
const {PHRASES}=new Function(source('src/curriculum.ts')+';return {PHRASES};')();
const entries=ITEMS.map(i=>({language:'en',kind:'word',text:i.name,file:`en-${i.name.toLowerCase()}-word.mp3`}));
for(const [id,p] of Object.entries(PHRASES))for(const language of ['en','ar'])entries.push({language,kind:'phrase',text:p.text[language],file:`${language}-${id.toLowerCase()}-phrase.mp3`});
process.stdout.write(JSON.stringify(entries,null,2));
