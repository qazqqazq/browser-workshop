/* Shared training example. No network, credentials or background activity. */
const Crew=(()=>{
const sites=['Север','Парк','Берёзовая']
const work=['Плитка','Шпаклёвка','Покраска','Стяжка']
const sets=[
 ['уложили плитку','кладу кафель','облицевали плиткой','смонтировали керамогранит','выкладывал плиточную стену','продолжили укладку кафеля','плиточник закончил холл'],
 ['прошпаклевали стены','финишная шпаклёвка','шпатлевали потолки','нанесена шпаклёвка','шпаклюем стены','шпаклевание откосов'],
 ['покрасили потолок','окраска по грунту','малярные работы','покраска','прошли краской','покрашена стена','красили фасад'],
 ['сделали стяжку','залили стяжку на полу','выполнили стяжку','полусухая стяжка','укладка стяжки пола','заливка стяжки']
]
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').trim()
const words=s=>norm(s).match(/[а-я]+/g)||[]
const grams=s=>new Set(words(s).filter(k=>k.length>3).flatMap(k=>Array.from({length:k.length-2},(_,i)=>k.slice(i,i+3))))
const training=sets.map(row=>row.map(grams))
const df=Object.create(null)
for(const group of training)for(const g of new Set(group.flatMap(s=>[...s])))df[g]=(df[g]||0)+1
const weight=g=>1/(df[g]||1)
const similarity=(a,b)=>{
 const common=[...a].filter(v=>b.has(v)).reduce((acc,v)=>acc+weight(v),0)
 return common / Math.sqrt(Math.max(5,a.size)*Math.max(4,b.size))
}
function guess(src){
 const tokens=words(src)
 if(/(перевез|привез|вывез|достав|продал|сломал|купил|демонти|разобр|снимал|снял|отбил|убрал|нужен|отремонт|разгруз|заказал|краскопульт|плиткорез|расход|закуп|закончилась|собирал|собрал|поправил)/.test(norm(src)))return null
 const input=grams(src)
 const classes=training.map((row,id)=>[Math.max(...row.map(ex=>similarity(ex,input))),id]).sort((a,b)=>b[0]-a[0])
 if(classes[0][0]<.32||classes[0][0]-classes[1][0]<.13)return null
 const strengths=[[/(плит|керамогранит|кафел)/],[/шпа[тк]л/],[/покра|окра|крас|краск|маляр/],[/стяжк/]]
 const supported=strengths.map(([regex])=>tokens.some(s=>regex.test(s)))
 return supported.filter(Boolean).length===1 && supported[classes[0][1]]?classes[0][1]:null
}
const fresh=rev=>({rev,site:null,work:null,amount:null,step:'text'})
const phase=s=>s.work===null?'work':s.site===null?'site':s.amount===null?'amount':'summary'
function area(value,bare=false){
 const v=norm(value)
 if(/[-−–—+±~≈\/=:<>]|(^|[^0-9])[.,]\d|[,\.]([.,])/.test(v)||/(?:около|примерно|почти|порядка|больше|меньше|еще|плюс|минус|минимум|максимум|план|остал)/.test(v))return null
 const rest=v.replace(/м\s*2(?!\d)/g,'м²')
 const numbers=rest.match(/[0-9]+(?:[.,][0-9]+)?/g)||[]
 if(numbers.length!==1)return null
 const match=/^(\d{1,5})(?:[.,](\d{1,2}))?$/.exec(numbers[0])
 if(!match)return null
 if(bare&&!/^[0-9]/.test(rest))return null
 const suffix=rest.slice(rest.indexOf(numbers[0])+numbers[0].length).trim()
 if(!(/^(?:м²|кв\.?\s*м\.?|квадрат(?:а|ов|ных метра|ных метров)?)($|[ ,.!?])/i.test(suffix)||(bare&&!suffix&&rest===numbers[0])))return null
 const n=Number(match[1])*100+Number((match[2]||'0').padEnd(2,'0'))
 return n>0&&n<=1000000?n:null
}
const amount=n=>String(n/100).replace('.',',')
const labels={work:'Выбрать работу',site:'Объект',amount:'Площадь',cancel:'Отменить',start:'Новый отчёт',save:'Подтвердить',edit:'Исправить площадь',relocate:'Сменить объект',replace:'Сменить работу'}
function view(s){
 let prompt,opts=[]
 if(s.step==='text')prompt='Что сделали за смену? Одна работа за сообщение.'
 if(s.step==='blocked')prompt='Пришлите одно выполненное действие без отрицаний и планов. Например, «уложили плитку».'
 if(s.step==='work'){prompt='Уточните один вид выполненных работ.';opts=work.map((k,i)=>['work'+i,k])}
 if(s.step==='site'){prompt='Выбрано «'+work[s.work]+'». На каком объекте работали?';opts=sites.map((k,i)=>['site'+i,k])}
 if(s.step==='amount')prompt='Объект «'+sites[s.site]+'». Сколько м² выполнено? Введите точное число, например 18,5.'
 if(s.step==='summary'){
  prompt='Проверьте перед записью\n'+sites[s.site]+' · '+work[s.work]+' · '+amount(s.amount)+' м²'
  opts=['save','edit','relocate','replace'].map(a=>[a,labels[a]])
 }
 if(s.step==='done'||s.step==='cancel'){
  prompt=s.step==='done'?'Записано. В таблицу добавлена одна строка.':'Черновик отменён. Таблица не изменилась.'
  opts=[['start',labels.start]]
 }
 if(['summary','amount','site','work','blocked'].includes(s.step))opts.push(['cancel',labels.cancel])
 return {prompt,buttons:opts.map(([id,text])=>({text,callback_data:s.rev+':'+id}))}
}
function move(before,input){
 let s={...before,rev:before.rev+1}, row=null, note=''
 if(input.callback_data){
   const b=view(before).buttons.find(b=>b.callback_data===input.callback_data)
   if(!b)return {state:before,row:null,stale:true,note:'Этот вариант устарел. Используйте последнее сообщение.'}
   const action=b.callback_data.split(':')[1]
   if(action==='start')s=fresh(s.rev)
   if(action==='cancel')s={...fresh(s.rev),step:'cancel'}
   if(action.startsWith('site')){s.site=Number(action.slice(4));s.step=phase(s)}
   if(action.startsWith('work')){s.work=Number(action.slice(4));s.step=phase(s)}
   if(action==='edit'){s.amount=null;s.step='amount'}
   if(action==='relocate'){s.site=null;s.step='site'}
   if(action==='replace'){s.work=null;s.step='work'}
   if(action==='save'){
    if(before.step!=='summary'||!sites[s.site]||!work[s.work]||!Number.isInteger(s.amount)||s.amount<=0||s.amount>1000000)throw new Error('incomplete')
    row={site:sites[s.site],work:work[s.work],amount:s.amount};s={...fresh(s.rev),step:'done'}
   }
 }else{
   const msg=norm(input.text||'')
   if(msg==='/start')s=fresh(s.rev)
   else if(msg==='/cancel')s={...fresh(s.rev),step:'cancel'}
   else if(!msg||msg.length>280||/(?:^|[^а-я])(?:не|нет|ни|будем|нужно|завтра|хотим|собираемся|пока|задача|потом|надо|план[а-я]*|осталось)(?:[^а-я]|$)|[?]/i.test(msg)){
    s={...fresh(s.rev),step:'blocked'}
   }
   else if(s.step==='amount'){
    s.amount=area(msg,true)
    if(s.amount===null||words(msg).filter(w=>!['м','кв','квадрат','квадрата','квадратов','квадратных','метра','метров'].includes(w)).length){s.amount=null;note='Нужна одна площадь от 0,01 до 10 000 м². Используйте не более двух знаков после запятой.'}
    s.step=phase(s)
   }else if(s.step==='site'&&sites.some(x=>norm(x)===msg)){
    s.site=sites.findIndex(x=>norm(x)===msg);s.step=phase(s)
   }else{
    const list=[['север','севере'],['парк','парке'],['березовая','березовой']].map((x,k)=>words(msg).some(w=>x.includes(w))?k:-1).filter(k=>k>=0)
    s={...fresh(s.rev),site:list.length===1?list[0]:null,work:guess(msg),amount:area(msg)}
    if(list.length>1||s.work===null){s.amount=null;note='Выберите значения вручную для одной работы.'}
    s.step=phase(s)
   }
 }
 return {state:s,row,note,stale:false}
}
return {move,view,fresh,area,amount,guess,sites,work}
})()
if(typeof module!=='undefined')module.exports=Crew
