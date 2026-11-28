// Export only fixed lesson content for the optional development-time audio generator.
const fs = require('node:fs');
const path = require('node:path');
const { stripTypeScriptTypes } = require('node:module');
const root = path.resolve(__dirname, '..');
function source(file) { return stripTypeScriptTypes(fs.readFileSync(path.join(root,file),'utf8')).replace(/^import .*;\s*$/gm,'').replace(/\bexport /g,''); }
const {ITEMS} = new Function('require',source('src/data.ts')+';return {ITEMS};')(()=>1);
const {lesson} = new Function('ITEMS',source('src/content.ts')+';return {lesson};')(ITEMS);
const entries = ITEMS.flatMap(item => {
 const l=lesson(item.name,'ar');
 return [{id:item.name,kind:'word',text:l.name,file:`${item.name.toLowerCase()}-word.mp3`},{id:item.name,kind:'story',text:l.story,file:`${item.name.toLowerCase()}-story.mp3`}];
});
process.stdout.write(JSON.stringify(entries,null,2));
