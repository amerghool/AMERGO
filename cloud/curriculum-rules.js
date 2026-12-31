// Source-backed UNIT scope, not a claim of complete textbook or lesson coverage.
// The publisher's public revision guides supply evidence of topics, not permission
// to reproduce its exercises. All Amergo explanations and questions are original.
const publisher='https://storage.gps.com.eg/qrs/pdf/';
const sourceFiles={
 3:'1794987421_erLQZ8dI.pdf',5:'1794998594_lQJkdMi0.pdf',
 6:'1795004854_Obo80UPM.pdf',7:'1794997800_PfUPEJqj.pdf',
 9:'1795004983_IZZpYdmW.pdf'
};
const scope={
 3:[['present-affirm','be'],['possessive'],['place','past-regular'],['past-irregular'],['present-affirm'],['continuous']],
 5:[['present-full','frequency'],['countability','some-any'],['past-full'],['time-prepositions'],['comparatives'],['comparatives']],
 6:[['present-full'],['continuous'],['can','able-to'],['must','should'],['past-full'],[]],
 7:[['present-full','frequency'],['can','continuous'],['past-full'],['conditional-1','should'],['going-to'],['must']],
 9:[['perfect','perfect-passive','since-for'],['conditional-3'],['future-passive','will'],['must','should','contrast'],['imperative','sequence'],['reported']]
};
const printedPages={3:[7,null,17,null,null,null],5:[7,13,null,null,32,32],6:[null,null,null,25,null,null],7:[8,null,null,31,38,46],9:[12,24,30,40,50,61]};
const records=new Map();
for(let grade=1;grade<=9;grade++)for(let term=1;term<=2;term++)for(let unit=1;unit<=6;unit++){
 const ruleIds=Object.freeze(term===1?[...(scope[grade]?.[unit-1]||[])]:[]);
 const source=term===1&&sourceFiles[grade]?Object.freeze({
   publisher:'المعاصر',kind:grade===9?'publisher-sample-tests':'publisher-revision',
   url:publisher+sourceFiles[grade],
   section:grade===5&&unit>=5?'Units 5–6':`Unit ${unit}`,
   printedPage:printedPages[grade]?.[unit-1]||null
 }):null;
 records.set(`${grade}-${term}-${unit}`,Object.freeze({
   grade,term,unit,ruleIds,source,
   status:ruleIds.length?'source-backed-unit':'pending-source',
   // A teacher must check the full edition before formal curriculum approval.
   teacherApproved:false,lessonMapping:'pending',otherSkills:'supplementary-unverified'
 }));
}
export function unitCurriculum(grade,term,unit){
 return records.get(`${grade}-${term}-${unit}`)||null;
}
export const curriculumCoverage=()=>[...records.values()];
