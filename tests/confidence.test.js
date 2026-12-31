const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const source=fs.readFileSync(__dirname+'/../practice.js','utf8');
const nextReview=new Function('document','localStorage',source+'\nreturn nextReview;')({addEventListener(){}},{getItem:()=>null});

test('review intervals cross year boundaries and advance only when due',()=>{
  let record=nextReview(null,'again','2026-12-31');
  assert.equal(record.due,'2027-01-01');
  for(const date of ['2027-01-04','2027-01-11','2027-01-25','2027-02-08']){
    const today=record.due;
    record=nextReview(record,'known',today);
    assert.equal(record.due,date);
    assert.deepEqual(nextReview(record,'known',today),record);
  }
  assert.equal(nextReview(record,'review','2027-01-26').due,'2027-01-27');
  assert.equal(nextReview(null,'again','2028-02-28').due,'2028-02-29');
});
