import { itemStore } from '../../../../lib/db.ts';
import { errorResponse } from '../../../../lib/http.ts';
import { readPhotoRequest } from '../../../../photo/readPhotoRequest.ts';
// P05-UPLOAD: POST /api/items/<id>/photo. Сначала проверка, затем изменение записи.
export async function POST(request: Request, { id }: Record<string, string>) {
  try {
    // Ограниченное чтение тела, JSON только с base64, канонический base64, целый JPEG,
    // до 300 КиБ и до 800 px, повторная очистка метаданных. Любой отказ — до записи.
    const photo = await readPhotoRequest(request);
    const store = await itemStore();
    const item = await store.setPhoto(id, photo);
    // Несуществующий ID не создаёт новую находку.
    if (!item) return Response.json({ error: 'Находка не найдена' }, { status: 404 });
    // Публичная карточка с фото; контакт исключён проекцией publicItem.
    return Response.json({ item, store: store.kind });
  } catch (error) {
    // 400/413 от readPhotoRequest, 503 при недоступной базе; прежнее фото не меняется.
    return errorResponse(error);
  }
}
