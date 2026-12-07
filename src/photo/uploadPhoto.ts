import type { Item } from '../lib/types.ts';
import type { PreparedPhoto } from './contracts.ts';
import { privacyPayload } from './privacyPayload.ts';
export async function uploadPhoto(id: string, photo: PreparedPhoto): Promise<Item> {
  const payload=privacyPayload(photo);
  let response: Response;
  try {response=await fetch(`/api/items/${encodeURIComponent(id)}/photo`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});}
  catch(error){if(error instanceof Error&&error.message.startsWith('TODO '))throw error;throw new Error('Нет связи с сервером. Изображение оставлено для повтора.');}
  const body=await response.json().catch(()=>null);
  if(!response.ok)throw new Error(body?.error??'Не удалось сохранить фото');
  if(!body?.item?.photo)throw new Error('Сервер не вернул фотографию');
  return body.item;
}
