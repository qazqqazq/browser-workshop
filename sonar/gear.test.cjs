const {test}=require('node:test');
const assert=require('node:assert/strict');
const {start,swap,assess,equip,slots}=require('./gear.js');
test('Insufficient power preserves current gear. A suitable cell unlocks the selection.',()=>{
  assert.equal(assess(start,1).ready,false);
  assert.deepEqual(equip(start,1,1,1),start);
  assert.equal(assess(swap(start,1,1),1).power,1);
  assert.equal(assess(equip(equip(start,2,1,1),1,1,1),1).ready,true);
});
test('Every configuration, objective and one-slot change',()=>{
  let checked=0;
  for(let m=0;m<3;m++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const g=Object.freeze([i,j,k]);
    const s=assess(g,m);
    const fits=[2,4,7][i]+[2,4,7][j]<=[7,10,12][k];
    assert.equal(s.fits,fits);
    assert.equal(s.ready,fits && i>=[0,1,2][m] && j>=[0,1,1][m]);
    if(s.power!==-1)assert.ok(slots[2][s.power][1]>=s.used);
    for(let r=0;r<3;r++)for(let c=0;c<3;c++){
      const expected=g.slice();expected[r]=c;
      assert.deepEqual(swap(g,r,c),expected);
      const shouldChange=[2,4,7][expected[0]]+[2,4,7][expected[1]]<=[7,10,12][expected[2]];
      assert.deepEqual(equip(g,r,c,m),shouldChange?expected:g);checked++;
    }
  }
  assert.equal(checked,729);
});
test('Fails safely on unknown modules and objectives',()=>{
  for(const g of [[-1,2,1],[0,2,undefined],['0',0,1],[2,2],null,Array(3)])assert.throws(()=>assess(g,1),RangeError);
  assert.throws(()=>assess(start,3),RangeError);assert.throws(()=>swap(start,2,7),RangeError);
});
test('Hint and install sequence reaches every objective from every legal initial loadout and selection',()=>{
  let count=0,max=0;
  const {hint}=require('./gear.js');
  for(let m=0;m<3;m++)for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    if(!assess([i,j,k],m).fits)continue;
    for(let r=0;r<3;r++)for(let c=0;c<3;c++){
      let row=r,col=c,g=[i,j,k],changes=0;
      while(changes<20){
        const h=hint(g,row,col,m);
        if(h)[row,col]=h;
        else if(g[row]!==col)g=equip(g,row,col,m);
        else break;
        changes++;
      }
      assert.ok(assess(g,m).ready&&changes<20,[m,i,j,k,r,c].join(','));
      count++;max=Math.max(max,changes);
    }
  }
  console.log(count+' paths to a valid kit, up to '+max+' steps');
});
