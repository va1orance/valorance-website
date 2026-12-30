// The screenshots are release artifacts. Invalidate them when a rendered
// product, a source screenshot, the device model or a capture changes.
const fs = require('node:fs');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const file = 'tools/preview-state.json';
function snapshot(){
  const files = ['tools/zen.cjs','assets/zen/model.js','tools/handset.cjs','tools/capture-showcase.cjs'];
  function walk(path) {
    for (const entry of fs.readdirSync(path,{withFileTypes:true})) {
      const child = path+'/'+entry.name;
      if (entry.name.startsWith('.'))continue;
      if (entry.isDirectory())walk(child);
      else if(entry.isFile() && /\.(html|css|js|svg|png|webp|jpg|jpeg|woff2?|ttf)$/i.test(child))files.push(child);
    }
  }
  for (const dir of ['assets/showcase','vista','valenora','islandbridge','macrolift','learneth','night','typetris','doro-doro'])walk(dir);
  const state={};
  for (const name of files.sort())state[name]=crypto.createHash('sha256').update(fs.readFileSync(name)).digest('hex');
  return state;
}
function save(){fs.writeFileSync(file,JSON.stringify(snapshot(),null,2)+'\n')}
function verify(){
  const old=JSON.parse(fs.readFileSync(file));
  const current=snapshot();
  const changed=[...new Set([...Object.keys(old),...Object.keys(current)])].filter(k=>old[k]!==current[k]);
  assert(!changed.length,'Run node tools/capture-showcase.cjs to refresh previews. Changed files: '+changed.join(', '));
}
module.exports={save,verify};
if(require.main===module)verify();
