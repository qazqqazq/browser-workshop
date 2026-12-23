(function(root,factory){
 if(typeof module==='object'&&module.exports)module.exports=factory();else root.Paper=factory();
})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const fig='#563020',cream='#fff9e8',leaf='#647035',moss='#2a402a',fruit='#c5cb62',red='#b4452a',ice='#fdf2d5',berry='#5a214a',pink='#f9b9ba',sun='#ef8636';
const body="Arial, Helvetica, sans-serif",serif="Georgia, Times New Roman, serif";
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function page(title,w,h,bg,els){
 return '<svg role="img" aria-label="'+esc(title)+'" xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><title>'+esc(title)+'</title><rect width="'+w+'" height="'+h+'" fill="'+bg+'"/>'+els+'</svg>';
}
function text(x,y,size,words,col=fig,style='normal',tracking=0,font=serif,extra=''){
 return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="'+font+'" font-style="'+style+'" letter-spacing="'+tracking+'" text-anchor="middle" fill="'+col+'" '+extra+'>'+esc(words)+'</text>';
}
const sans=(x,y,n,s,col=fig,k=3)=>text(x,y,n,s,col,'normal',k,body);
const g=(a,b)=>'<g transform="'+a+'">'+b+'</g>';
const d=(f,c,st='none',sw=1)=>'<path d="'+f+'" fill="'+c+'" stroke="'+st+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+sw+'"/>';
const cir=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const fine=(a,c=fig,w=1.6)=>d(a,'none',c,w);
const star=(x,y,r,c)=>g('translate('+x+' '+y+') scale('+r/10+')',d('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z',c));
const box=(x,y,w,h,c,sw=1.8)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="'+c+'" stroke-width="'+sw+'"/>';
function pear(color,ink,glow){
 const shape='M 0 -64 C 39 -66 28 -21 54 7 C 83 44 66 86 8 88 C -44 90 -85 58 -57 14 C -31 -24 -34 -63 0 -64Z';
 let specks='';
 for(let i=0;i<97;i++){
  const y=-52+(i*29%132),x=Math.sin(i*12.7)*(y<0?19:(y<70?47:24));
  specks+=cir(x.toFixed(2),y,(.4+(i%6)/5).toFixed(2),i%4?ink:glow);
 }
 let hatch='';
 for(let k=0;k<8;k++)hatch+=fine('M '+(11+k*4)+' '+(9+k*2)+'q 13 40 '+(-13+k*2)+' '+(64-k*2),ink,1.3);
 return d(shape,color,ink,2.4)+g('translate(0 1)',specks)+hatch+d('M -4 -57Q -3 -88 18 -101L21 -96Q 4 -80 2 -55Z',ink)+
 d('M 9 -85Q39 -119 76 -96Q62 -67 9 -85Z',ink)+fine('M 13 -86Q44 -93 69 -96',glow,1.5)+fine('M -28 0 Q -23 -9 -21 -24 M -47 23Q -62 49 -38 65',glow,3.1)+fine('M -5 76q 6 -4 11 2',ink,2);
}
const pair=(x,y,s)=>g('translate('+x+' '+y+') scale('+s+')',g('translate(-39 7) rotate(-21)',pear(fruit,moss,cream))+g('translate(46 4) rotate(23) scale(-.91 .91)',pear('#edab55',fig,cream)));
function sign(){
 return page('Welcome sign for Elia and Rowan',600,644,cream,box(15,15,570,614,leaf,2)+box(22,22,556,600,leaf,1)+sans(300,78,16,'WELCOME TO THE WEDDING OF',moss,3)+pair(300,202,.95)+text(300,383,101,'Elia',fig,'italic',-4)+text(296,467,86,'& Rowan',fig,'italic',-4)+fine('M238 510H362',leaf)+sans(300,558,17,'20 MARCH 2027',moss,4)+text(300,590,19,'The Orchard House',fig,'italic'));
}
function menu(){
 return page('Dinner menu for Elia and Rowan',380,798,moss,box(13,13,354,772,'#c7ce88',1.8)+box(19,19,342,760,'#c7ce88',.8)+sans(190,72,13,'ELIA  &  ROWAN',cream,3)+text(190,151,73,'Dinner',cream,'italic',-4)+pair(190,225,.55)+sans(190,339,14,'TO BEGIN',fruit,3)+text(190,379,24,'Grilled pear',cream)+text(190,411,20,'Chicory, ricotta, lemon',cream,'italic')+fine('M165 446h50',fruit,1.5)+sans(190,490,14,'MAIN COURSE',fruit,3)+text(190,530,24,'Wild mushroom ravioli',cream)+text(190,562,20,'Sage and brown butter',cream,'italic')+fine('M165 597h50',fruit,1.5)+sans(190,640,14,'TO FINISH',fruit,3)+text(190,681,24,'Almond tart',cream)+text(190,714,20,'Poached pears, vanilla',cream,'italic'));
}
function place(name){
 return page('Place card for '+name,550,216,cream,box(10,10,530,196,leaf,1.6)+g('translate(71 111) scale(.57) rotate(-14)',pear(fruit,moss,cream))+sans(312,63,15,'TABLE FOUR',moss,4)+text(312,140,51,name,fig,'italic',-1.6,serif,'data-fit="372" data-mid="125"'));
}
function moon(x,y,k){
 const stars=[[89,-76,14],[-90,-64,10],[-44,97,8],[51,-110,7],[105,9,10],[78,70,6],[-109,-2,7]];
 return g('translate('+x+' '+y+') scale('+k+')',stars.map(([X,Y,R])=>star(X,Y,R,sun)).join('')+d('M -6 -90 C -99 -75 -128 47 -35 83 C 23 105 93 71 97 14 C 56 70 -18 57 -36 -3 C -46 -38 -31 -67 -6 -90Z','#f4bd44',berry,2.5)+fine('M -60 -10q8 11 15 0',berry,3)+cir(-62,6,6,pink)+g('translate(22 -12) rotate(14) scale(.48)',pear(pink,berry,ice))+star(48,4,8,sun)+star(-11,-73,7,berry));
}
function scallops(c,w,h){
 let res='';
 for(let i=18;i<=w;i+=36)res+=cir(i,0,18.75,c)+cir(i,h,18.75,c);
 for(let i=18;i<=h;i+=36)res+=cir(0,i,18.75,c)+cir(w,i,18.75,c);
 return res;
}
function card(name){
 return page('First-month e-card for '+name,576,720,ice,scallops(pink,576,720)+sans(288,95,16,'ONE WHOLE MONTH',berry,4.6)+moon(288,265,1.26)+text(288,465,42,'Our little moon,',berry,'italic',-1.5)+text(288,555,91,name,berry,'normal',-3,serif,'data-fit="474" data-mid="525"')+fine('M195 592H381',sun)+text(288,638,23,'Thank you for celebrating with us.',berry)+sans(288,677,13,'20 MARCH 2027',berry,3.5));
}
function tag(name){
 return page('Gift tag for '+name,396,432,berry,scallops(pink,396,432)+star(198,61,14,'#ffc549')+text(198,120,31,'A little sweetness',ice,'italic',-1)+text(198,158,29,'with love from',ice,'italic',-.9)+text(198,245,73,name,ice,'normal',-2,serif,'data-fit="320" data-mid="219"')+g('translate(198 332) scale(.60) rotate(-13)',pear(pink,ice,berry))+star(116,316,10,pink)+star(270,351,7,sun));
}
return {sign,menu,place,card,tag};
});
