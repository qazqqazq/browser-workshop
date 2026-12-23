(function(root,factory){
  if(typeof module==='object'&&module.exports)module.exports=factory();
  else root.calls=factory();
})(typeof globalThis==='object'?globalThis:this,()=>{
  'use strict';
  return count=>{
    if(!Number.isInteger(count)||count<0||count>100||count%10!==0) throw RangeError('Количество должно быть кратно десяти');
    const time=count*7/10, price=(100-count)/10;
    return {time,price,total:time+price,delta:time+price-32};
  };
});
