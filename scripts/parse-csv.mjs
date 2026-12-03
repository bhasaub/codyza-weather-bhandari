export function parseCsv(text) {
  const rows=[]; let row=[], field='', quoted=false;
  for(let i=0;i<text.length;i++) {
    const ch=text[i];
    if(ch==='"') {
      if(quoted&&text[i+1]==='"') {field+='"';i++;} else quoted=!quoted;
    } else if(!quoted&&ch===',') {row.push(field);field='';}
    else if(!quoted&&ch==='\n') {row.push(field);rows.push(row);row=[];field='';}
    else if(!quoted&&ch==='\r') continue;
    else field+=ch;
  }
  if(quoted) throw new Error('Malformed CSV');
  if(row.length||field) {row.push(field);rows.push(row);}
  return rows;
}
