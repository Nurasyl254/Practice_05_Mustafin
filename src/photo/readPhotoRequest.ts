import { HttpError } from '../lib/http.ts';
import { MAX_BYTES, MAX_SIDE, type Photo } from './contracts.ts';
import { decode64, encode64 } from './encoding.ts';
import { cleanJpeg } from './jpeg.ts';
const MAX_BODY=420_000;
// Готовая инфраструктура: размер ограничен во время чтения, до JSON.parse.
export async function readPhotoRequest(request: Request): Promise<Photo> {
  const reader=request.body?.getReader();if(!reader)throw new HttpError(400,'Нужен JSON с base64');
  const chunks: Uint8Array[]=[];let count=0;
  try {while(true){const {done,value}=await reader.read();if(done)break;count+=value.length;if(count>MAX_BODY){await reader.cancel();throw new HttpError(413,'Слишком большое тело запроса');}chunks.push(value);}} finally{reader.releaseLock();}
  const data=new Uint8Array(count);let at=0;for(const c of chunks){data.set(c,at);at+=c.length;}
  let body: unknown;try{body=JSON.parse(new TextDecoder().decode(data));}catch{throw new HttpError(400,'Нужен корректный JSON');}
  if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==1||!('base64' in body)||typeof body.base64!=='string')throw new HttpError(400,'Передайте только поле base64');
  try {
    const bytes=decode64(body.base64);if(bytes.length>MAX_BYTES)throw new HttpError(413,'JPEG больше 300 КиБ');
    const clean=cleanJpeg(bytes);if(Math.max(clean.width,clean.height)>MAX_SIDE)throw new HttpError(413,'Сторона JPEG больше 800 px');
    return {base64:encode64(clean.data),width:clean.width,height:clean.height,bytes:clean.data.length};
  }catch(error){if(error instanceof HttpError)throw error;throw new HttpError(400,error instanceof Error?error.message:'Нужен JPEG');}
}
