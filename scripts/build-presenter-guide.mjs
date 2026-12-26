import {readFile,writeFile} from 'node:fs/promises';
const file='GUIA-APRESENTADORES.md';let text=(await readFile(file,'utf8')).split('## Referência completa das falas configuradas')[0];
const model=JSON.parse(await readFile('alexa/interactionModels/custom/pt-BR.json','utf8')).interactionModel.languageModel;
text+='## Referência completa das falas configuradas\n\nChaves entre {} representam o nome ou número falado. A lista documenta as frases configuradas; cada família está explicada acima. Variações livres podem precisar do início “interpreta”.\n';
for(const intent of model.intents)if(intent.samples?.length)text+='\n### '+intent.name+'\n\n'+intent.samples.map(s=>'- '+s).join('\n')+'\n';
await writeFile(file,text);await writeFile('client/public/guia-apresentadores.txt',text);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let table=false;const parts=[];
for(const line of text.split('\n')){if(line.startsWith('|')){if(/^[|:\s-]+$/.test(line))continue;if(!table){parts.push('<table>');table=true;}parts.push('<tr>'+line.replace(/^\||\|$/g,'').split('|').map(c=>'<td>'+escape(c.trim())+'</td>').join('')+'</tr>');continue;}if(table){parts.push('</table>');table=false;}if(line.startsWith('#')){const n=Math.min(3,line.match(/^#+/)[0].length);parts.push('<h'+n+'>'+escape(line.replace(/^#+\s*/,''))+'</h'+n+'>');}else if(line)parts.push('<p>'+escape(line)+'</p>');}
if(table)parts.push('</table>');
await writeFile('client/public/guia.html','<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Guia para apresentar Ciência Delas</title><style>body{background:#080d18;color:#e7f1fa;font:17px/1.7 system-ui;margin:0 auto;padding:30px;max-width:1000px}a{color:#70defa}h1,h2,h3{line-height:1.2;margin-top:2em}table{border-collapse:collapse;display:block;overflow:auto}td{border:1px solid #36505c;padding:12px;min-width:110px}tr:first-child{background:#183642}p{overflow-wrap:anywhere}@media print{body{background:white;color:black;font-size:11pt}td{border-color:#aaa}}</style><nav><a href="/">Site</a> · <a href="/apresentacao">Painel</a> · <a href="/guia-apresentadores.txt" download>Baixar guia para o grupo</a></nav>'+parts.join('')+'</html>');
console.log('Guia e referência atualizados. '+model.intents.length+' intenções.');
