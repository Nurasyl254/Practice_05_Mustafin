// Готовое преобразование работает и в Hermes, и в браузере, без Buffer в приложении.
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
export function encode64(bytes: Uint8Array): string {
  let out = '';
  for (let i=0;i<bytes.length;i+=3) {
    const a=bytes[i], b=bytes[i+1], c=bytes[i+2];
    out+=alphabet[a>>2]+alphabet[((a&3)<<4)|((b??0)>>4)]+(i+1<bytes.length?alphabet[((b&15)<<2)|((c??0)>>6)]:'=')+(i+2<bytes.length?alphabet[c&63]:'=');
  }
  return out;
}
export function decode64(value: string): Uint8Array {
  if (!value || value.length%4 || !/^[A-Za-z0-9+/]*={0,2}$/.test(value)) throw new Error('Нужен корректный base64 без префикса data:');
  const padding=value.endsWith('==')?2:value.endsWith('=')?1:0;
  const out=new Uint8Array(value.length/4*3-padding);let at=0;
  for(let i=0;i<value.length;i+=4){const n=(alphabet.indexOf(value[i])<<18)|(alphabet.indexOf(value[i+1])<<12)|((alphabet.indexOf(value[i+2])&63)<<6)|(alphabet.indexOf(value[i+3])&63);for(const shift of [16,8,0])if(at<out.length)out[at++]=(n>>shift)&255;}
  if(encode64(out)!==value)throw new Error('Неканонический base64');
  return out;
}
