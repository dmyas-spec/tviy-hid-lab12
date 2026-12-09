const {test}=require('node:test');const assert=require('node:assert/strict');
const base={quantity:'2',category:'family',gift:false,delivery:'pickup'};
test('Happy Path and options',async()=>{const {calculate}=await import('../js/calculator-core.mjs');
assert.equal(calculate(base).total,1200);assert.equal(calculate({...base,gift:true,delivery:'courier'}).total,1480);
assert.equal(calculate({...base,quantity:'4',delivery:'courier'}).shipping,0);});
for(const value of ['', ' ', '-1','0','1.5','abc','Infinity','NaN','1e3','21','999999999999999999999'])
test('Reject '+JSON.stringify(value),async()=>{const {calculate}=await import('../js/calculator-core.mjs');assert.equal(calculate({...base,quantity:value}).ok,false);});
test('Bounds and tampered options',async()=>{const {calculate}=await import('../js/calculator-core.mjs');
for(const n of ['1','20'])assert.equal(calculate({...base,quantity:n}).ok,true);
for(const category of ['__proto__','constructor','unknown'])assert.equal(calculate({...base,category}).ok,false);
assert.equal(calculate({...base,delivery:'fake'}).ok,false);});
