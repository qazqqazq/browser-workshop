'use strict';
const rubles = cents => (cents/100).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽';
const pretty = hundredths => (hundredths/100).toLocaleString('ru-RU',{maximumFractionDigits:2});
const invalid = message => ({error:message});
function qty(value,limit=10000,zero=false){
  const txt=String(value).trim().replace(',','.');
  if(!/^\d{1,7}(\.\d{1,2})?$/.test(txt))return null;
  const n=Math.round(Number(txt)*100);
  return n>=Number(!zero)&&n<=limit*100?n:null;
}
function estimate(mode,s) {
  const size=qty(s.size), meters=pretty;
  if(mode==='fence'){
    const opening=qty(s.opening,10000,true),height=qty(s.height,10);
    if(!size||opening===null||opening>=size)return invalid('Укажите длину больше ширины проёмов. Длина — до 10 000 м, проёмы могут быть нулевыми.');
    if(!height)return invalid('Укажите высоту от 0,01 до 10 м.');
    const length=size-opening,area=length*height;
    if(area<100)return invalid('Для этого примера площадь должна быть не меньше 0,01 м².');
    const rule=s.rule;
    if(!['length','panel','panelB'].includes(rule))return invalid('Выберите способ расчёта.');
    const linear=rule==='length',rate=rule==='panelB'?5200:4000;
    const dimension=linear?meters(length)+' пог. м':(area/10000).toLocaleString('ru-RU',{maximumFractionDigits:4})+' м²';
    const formula=linear?'За погонный метр с монтажом':'За квадратный метр по каталогу';
    return {cents:linear?length*rate:Math.round(area*rate/100),prefix:'от ',details:[
      ['Общая длина',meters(size)+' м'],['Проёмы',meters(opening)+' м'],['Высота',meters(height)+' м'],['Без проёмов',meters(length)+' м'],
      [formula,dimension+' × '+rubles(rate*100)]],
      note:linear?'Монтаж входит в выбранную ставку. Уточните применимость цены к высоте. Ворота, калитка и доставка считаются отдельно.':'Указана стоимость полотна. Монтаж, ворота, калитка и доставка требуют уточнения. Цену за погонный метр к этой сумме не прибавляем.'};
  }
  if(mode==='sections'){
    const lengthB=qty(s.second,10000,true);
    if(!size||lengthB===null)return invalid('Первый участок должен быть больше нуля. Длина каждого участка — до 10 000 м.');
    const price={a:1065,b:1165}[s.model];
    if(!price)return invalid('Выберите модель.');
    const sides=[size,lengthB].filter(Boolean);
    const units=sides.map(n=>Math.ceil(n/100)),total=units.reduce((a,b)=>a+b,0);
    const remainder=sides.some(n=>n%100!==0);
    return {cents:total*price*100,prefix:remainder?'≈ ':'',details:[
      ['Секция '+(s.model==='a'?'А':'Б'),'ширина 1 м'],...sides.map((n,i)=>['Участок '+(i+1)+' · '+meters(n)+' м',units[i]+' шт.']),
      ['Только секции',total+' шт. × '+rubles(price*100)]],
      note:remainder?'Есть неполный метр. Количество округлено вверх по каждому участку. Уточните крайнюю секцию и возможность подгонки.':'Введены длины без проёмов. Стойки, крепёж, доставка и установка требуют отдельного расчёта.'};
  }
  if(mode==='volume'){
    const unit=qty(s.price,1000000);
    if(!size||!unit)return invalid('Укажите объём от 0,01 до 10 000 м² и ставку от 0,01 до 1 000 000 ₽ за м².');
    const gross=Math.round(size*unit/100),details=[['Площадь',meters(size)+' м²'],['Цена за м²',rubles(unit)],['До скидки',rubles(gross)]];
    if(size<10000)return {cents:null,details,note:'Оптовые условия в примере начинаются со 100 м². Уточните розничную цену.'};
    const at={30000:[10,12],50000:[12,15],100000:[15,20]}[size];
    if(at)return {cents:null,details:[...details,...at.map(d=>['Вариант со скидкой '+d+'%',rubles(Math.round(gross*(100-d)/100))])],note:'Эта площадь лежит на границе двух диапазонов в прайсе. До уточнения правила обе суммы остаются вариантами.'};
    const discount=size<30000?10:size<50000?12:size<100000?15:20;
    const cents=Math.round(gross*(100-discount)/100);
    return {cents,details:[...details,['Скидка '+discount+'%',rubles(gross-cents)]],note:'Ставка за метр условная. '+(size>=50000?'Согласуйте условия оплаты и поставки с менеджером.':'Условия поставки подтверждает менеджер.')};
  }
  if(mode==='cleaning'){
    if(!size||size%100||size>50000)return invalid('Введите целую площадь от 1 до 500 м².');
    const x=size/100,regular=s.service==='regular';
    const rates={regular:{40:1600,50:1800,60:2000,70:2200,80:2400},deep:{50:1600,60:1900,70:2200,80:2500,90:2800}};
    if(!rates[s.service])return invalid('Выберите вид уборки.');
    const base=(!regular&&x>=100)?35*x:rates[s.service][x];
    const details=[['Вид уборки',regular?'Регулярная':'Генеральная'],['Площадь',x+' м²']];
    if(!base)return {cents:null,details,note:regular&&x>=100?'Для регулярной уборки от 100 м² предусмотрена индивидуальная оценка.':'В этой таблице нет цены для выбранной площади. Уточните тариф без округления до ближайшей строки.'};
    const repeat=regular&&s.repeat===true;
    details.push([x>=100?'Ставка 35 ₽ за м²':'Минимум по таблице',rubles(base*100)]);
    if(repeat)details.push(['Повторный вызов · −10%', '−'+rubles(base*10)]);
    return {cents:base*(repeat?90:100),prefix:'от ',details,note:'Финальную стоимость подтверждает менеджер. Скидка на повторный вызов относится к регулярной уборке.'};
  }
  if(mode==='windows'){
    if(!size||size%100||size>50000)return invalid('Введите целую площадь от 1 до 500 м².');
    if(!['standard','extra','none'].includes(s.options))return invalid('Выберите состав услуги.');
    const base=Math.max(6000*100,size*30),extra=s.options==='extra'?150000:0;
    return {cents:base+extra,prefix:'от ',details:[['Генеральная · '+meters(size)+' м²',rubles(base)],['Мойка окон по тарифу','Включена'],['Дополнительные работы',rubles(extra)]],note:'В примере минимум равен 6 000 ₽. Отдельно оплачиваются только согласованные дополнительные работы. Конкретный состав услуги уточняет менеджер.'};
  }
  return invalid('Выберите пример.');
}
if(typeof module!=='undefined')module.exports={estimate,qty,rubles};
