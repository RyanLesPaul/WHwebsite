import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { metadata, products, makers, events } from '../data/site.mjs';
import { upcomingEvents } from '../tools/build.mjs';
test('All nine pages have unique metadata and one H1; all local hrefs resolve',async()=>{
 const titles=new Set();
 for(const [route,[title]] of Object.entries(metadata)) {
  const html=await readFile(`dist${route==='/'?'':route}/index.html`,'utf8');
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
  assert(!titles.has(title));titles.add(title);
  assert(html.includes('noindex, nofollow'));
  assert(!/unsplash|<form|type="email"|lorem ipsum/i.test(html));
  for(const [,href] of html.matchAll(/href="(\/[^"#]*)"/g)) {
   assert(href==='/styles.css' || href in metadata,`Unresolved: ${href}`);
  }
 }
 assert.equal(titles.size,9);
});
test('No invented records; only future confirmed events, sorted by date',()=>{
 assert.deepEqual([products,makers,events],[[],[],[]]);
 const now=Date.parse('2027-04-01T00:00:00-05:00');
 const sample=[{status:'anticipated',start:'2027-06-01T10:00:00-05:00'},{status:'confirmed',name:'Later',start:'2027-06-02T10:00:00-05:00'},{status:'confirmed',name:'Earlier',start:'2027-06-01T10:00:00-05:00'},{status:'confirmed',start:'2026-01-01T10:00:00-06:00'}];
 assert.deepEqual(upcomingEvents(sample,now).map(e=>e.name),['Earlier','Later']);
});
test('Public build excludes internal documents and source',async()=>{
 const files=await readdir('dist',{recursive:true});
 assert(!files.some(f=>/\.md$|\.pdf$|\.git|node_modules|^data|^tests|^tools/.test(f)));
 assert(files.includes('404.html'));
 assert((await readFile('dist/robots.txt','utf8')).includes('Disallow: /'));
 assert(!(await readFile('dist/sitemap.xml','utf8')).includes('<loc>'));
});
