import type { PreparedPhoto, PhotoPayload } from './contracts.ts';
import { cleanJpeg } from './jpeg.ts';
import { decode64, encode64 } from './encoding.ts';
// Тело запроса: только base64 очищенного JPEG. Без uri, имени файла, asset, EXIF и телефона.
export function privacyPayload(photo: PreparedPhoto): PhotoPayload {
  const bytes = decode64(photo.base64);
  // cleanJpeg удаляет сегменты APP0..APP15 (EXIF, XMP и др.) и комментарии COM.
  // Пиксели не меняются: лицо или документ в кадре останутся видны.
  const cleaned = cleanJpeg(bytes);
  return { base64: encode64(cleaned.data) };
}
