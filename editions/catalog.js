'use strict';
// Fixture for a fictional print exhibition. IDs are local to the example.
const collection=[
 {id:'flower',title:'Дикий клевер',type:'Растения',alt:'Светло-розовые лепестки на оранжевом фоне'},
 {id:'sun',title:'Жаркий полдень',type:'Геометрия',alt:'Синие арки, светлые линии и оранжевое солнце'},
 {id:'wave',title:'Течение',type:'Пейзажи',alt:'Зелёные волны с розовым диском'},
 {id:'grid',title:'Внутренний ритм',type:'Геометрия',alt:'Квадратная спираль на сиреневом фоне'},
 {id:'dots',title:'Круги на лепестках',type:'Растения',alt:'Золотые лепестки вокруг оранжевой середины'},
 {id:'steps',title:'Лестница от старого причала к южному берегу',type:'Пейзажи',alt:'Синие ступени на фоне лососевого неба'}
];
function filterPrints(category,query,ids,selectedOnly) {
 const clean=s=>s.toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
 return collection.filter(p=>(category==='Все'||p.type===category)&&(!selectedOnly||ids.has(p.id))&&clean(p.title+' '+p.type).includes(clean(query)));
}
function listPrints(ids){return collection.filter(p=>ids.has(p.id))}
if(typeof module!=='undefined')module.exports={collection,filterPrints,listPrints};
