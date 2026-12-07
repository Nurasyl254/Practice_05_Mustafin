// Готовая граница JPEG: разбирает маркеры, размеры, удаляет APP0..APP15 и COM.
// Это проверка контейнера, а не полный декодер пикселей. Студент не пишет этот разбор.
export function cleanJpeg(input: Uint8Array) {
  function fail(): never { throw new Error('Нужен целый JPEG: базовый или прогрессивный'); }
  if(input.length<4 || input[0]!==255 || input[1]!==216)fail();
  const parts: Uint8Array[]=[input.slice(0,2)];let pos=2,width=0,height=0,frames=0,scans=0,ended=false;
  while(pos<input.length){
    const start=pos;if(input[pos++]!==255)fail();while(input[pos]===255)pos++;
    const marker=input[pos++];
    if(marker===217){if(pos!==input.length)fail();parts.push(input.slice(start,pos));ended=true;break;}
    if(marker===216 || marker===0 || (marker>=208&&marker<=215))fail();
    if(pos+2>input.length)fail();const length=(input[pos]<<8)|input[pos+1];const end=pos+length;
    if(length<2 || end>input.length)fail();
    if(marker>=192 && marker<=207 && ![196,200,204].includes(marker)){
      if(![192,194].includes(marker)||length<8||++frames!==1)fail();
      height=(input[pos+3]<<8)|input[pos+4];width=(input[pos+5]<<8)|input[pos+6];
      if(!width||!height)fail();
    }
    const metadata=(marker>=224&&marker<=239)||marker===254;
    if(!metadata)parts.push(input.slice(start,end));pos=end;
    if(marker===218){
      if(!frames)fail();scans++;const scanStart=pos;
      while(pos<input.length){if(input[pos]!==255){pos++;continue;}let j=pos+1;while(input[j]===255)j++;if(j>=input.length)fail();if(input[j]===0||(input[j]>=208&&input[j]<=215)){pos=j+1;continue;}break;}
      parts.push(input.slice(scanStart,pos));
    }
  }
  if(!ended||!scans||frames!==1)fail();
  const bytes=new Uint8Array(parts.reduce((n,p)=>n+p.length,0));let at=0;for(const p of parts){bytes.set(p,at);at+=p.length;}
  return { data: bytes, width, height };
}
