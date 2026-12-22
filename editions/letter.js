'use strict';
// Only titles and categories from the fixed local collection enter the email.
function renderLetter(ids){
 const items=typeof module==='undefined' ? listPrints(ids) : require('./catalog.js').listPrints(ids);
 if(!items.length) return '';
 const palette={flower:'#de5322',sun:'#3a54b7',wave:'#126348',grid:'#a296d5',dots:'#e0a01b',steps:'#f4a891'};
 const rows=items.map((p,i)=>`<tr>
  <td width="45" valign="top" style="border-top:1px solid #dcd9e2;padding:19px 0;">
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="32"><tr><td height="32" width="32" bgcolor="${palette[p.id]}" style="line-height:32px;font-size:1px;border-radius:16px;">&nbsp;</td></tr></table>
  </td>
  <td valign="top" style="border-top:1px solid #dcd9e2;padding:16px 0;">
    <h2 style="margin:0;font:700 19px/25px Arial,sans-serif;color:#211e27;">${p.title}</h2>
    <p style="margin:5px 0 0;font:15px/21px Arial,sans-serif;color:#595460;">0${i+1} &nbsp;·&nbsp; ${p.type}</p>
  </td>
 </tr>`).join('\n');
 return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Поле · Выбранные работы</title></head>
<body style="padding:0;margin:0;background:#f1f0f7;color:#211e27;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">В подборке — «${items[0].title}». Всего работ в списке — ${items.length}.</div>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#f1f0f7">
<tr><td align="center" style="padding:16px 8px;">
<!--[if mso]><table role="presentation" align="center" width="560" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
<table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:560px;border-radius:16px;">
 <tr><td bgcolor="#4332af" style="padding:17px 20px;color:#ffffff;border-radius:16px 16px 0 0;font:bold 20px/26px Arial,sans-serif;">Поле &nbsp;·&nbsp; Галерея</td></tr>
 <tr><td style="padding:23px 20px 10px;">
 <h1 style="margin:0;color:#211e27;font:400 33px/37px Georgia,serif;">Ваш выбор</h1>
 <p style="margin:10px 0 21px;color:#595460;font:16px/24px Arial,sans-serif;">Собрали отмеченные работы в одно письмо, чтобы вы могли вернуться к ним позже.</p>
 <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
${rows}
 </table></td></tr>
 <tr><td bgcolor="#e5e1fb" style="padding:17px 20px;color:#473e60;font:14px/21px Arial,sans-serif;border-radius:0 0 16px 16px;">Учебный пример с вымышленными работами. Подготовлен с помощью ИИ. Письмо остаётся в браузере.</td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body></html>\n`;
}
if(typeof module!=='undefined') module.exports={renderLetter};
