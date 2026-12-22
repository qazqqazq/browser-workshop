(function(root,factory){
  const api=factory();
  if (typeof module!=='undefined' && module.exports) module.exports=api;
  else root.Gear=api;
})(typeof globalThis === 'object'?globalThis:this,function(){
  'use strict';
  const categories=['Оптика','Эхолот','Питание'];
  const slots=[
    [['Роса',4,2,'Мягкий свет для верхних ярусов.'],['Линза',7,4,'Две линзы собирают луч в узкий конус.'],['Полюс',10,7,'Светит сквозь густую взвесь у самого дна.']],
    [['Пинг',5,2,'Лёгкий датчик для мелководья.'],['Дельта',8,4,'Различает слабые сигналы за стенами каньона.'],['Кит',12,7,'Ловит дальний отклик затонувших башен.']],
    [['Ион',7,0,'Малый блок питания для ближних разведок.'],['Вольт',10,0,'Две независимые секции питают оптику и эхолот.'],['Вихрь',12,0,'Мощный сердечник для самых глубоких ярусов.']]
  ];
  const missions=[
    {name:'Тихий риф',light:4,echo:5,goal:'Найдите следы экспедиции у коралловых арок.'},
    {name:'Разлом Эхо',light:7,echo:8,goal:'Поймайте сигнал маяка за стеной каньона.'},
    {name:'Станция Ноль',light:10,echo:8,goal:'Осветите вход на заброшенную станцию.'}
  ];
  const start=[1,0,0];
  const valid=k=>Number.isInteger(k)&&k>=0&&k<3;
  function check(gear){
    if (!Array.isArray(gear)||gear.length!==3||!valid(gear[0])||!valid(gear[1])||!valid(gear[2]))throw RangeError('Три слота с модулями 0–2');
  }
  function swap(gear,row,col){
    check(gear);
    if(!valid(row)||!valid(col))throw RangeError('Нет такого модуля');
    return gear.map((g,i)=>i===row?col:g);
  }
  function assess(gear,mission){
    check(gear);
    if(!valid(mission))throw RangeError('Нет такой миссии');
    const [lens,sonar,cell]=gear.map((v,i)=>slots[i][v]);
    const used=lens[2]+sonar[2],cap=cell[1],light=lens[1],echo=sonar[1],need=missions[mission];
    const missing=[];
    if(light<need.light)missing.push({slot:0,qty:need.light-light,module:slots[0].findIndex(x=>x[1]>=need.light)});
    if(echo<need.echo)missing.push({slot:1,qty:need.echo-echo,module:slots[1].findIndex(x=>x[1]>=need.echo)});
    const fits=used<=cap;
    const power=slots[2].findIndex(x=>x[1]>=used);
    return {light,echo,used,cap,fits,power,missing,ready:fits&&!missing.length};
  }
  function equip(gear,row,col,mission){
    const proposal=swap(gear,row,col);
    return assess(proposal,mission).fits?proposal:gear.slice();
  }
  function hint(gear,row,col,mission){
    const s=assess(swap(gear,row,col),mission);
    if (!s.fits) {
      if(s.power!==-1) return [2,s.power];
      // The largest lens and sonar together exceed every cell.
      // Keep the high-power lens for the last route and reduce sonar first.
      return missions[mission].light>slots[0][1][1] ? [1,1] : [0,1];
    }
    if(gear[row]===col && s.missing.length){
      return [s.missing[0].slot,s.missing[0].module];
    }
    return null;
  }
  return {categories,slots,missions,start,swap,assess,equip,hint};
});
