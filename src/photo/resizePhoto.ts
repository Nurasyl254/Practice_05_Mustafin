import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { fitInside, MAX_BYTES, MAX_SIDE, type PickedPhoto, type PreparedPhoto } from './contracts.ts';
import { decode64 } from './encoding.ts';
// asset.uri — файл на устройстве, сервер его не видит. Здесь из него получаются байты JPEG до 800 px.
export async function resizePhoto(asset: PickedPhoto): Promise<PreparedPhoto> {
  // Масштаб ≤ 1: большое изображение уменьшается с сохранением пропорций, маленькое не увеличивается.
  const size = fitInside(asset.width, asset.height);
  // Ограничения загрузки: большой снимок декодируется сразу уменьшенным, без лишней памяти.
  const context = ImageManipulator.manipulate(asset.uri, { maxWidth: MAX_SIDE, maxHeight: MAX_SIDE });
  let image: Awaited<ReturnType<typeof context.renderAsync>> | undefined;
  try {
    context.resize(size);                    // только планирует преобразование
    image = await context.renderAsync();     // выполняет его и возвращает ImageRef
    const result = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.65, base64: true });
    if (!result.base64) throw new Error('Не удалось получить байты JPEG. Выберите изображение ещё раз.');
    // compress — качество 0..1, а не доля размера файла, поэтому предел проверяется по фактическим байтам.
    const bytes = decode64(result.base64).length;
    if (bytes > MAX_BYTES) {
      throw new Error(`JPEG получился ${Math.ceil(bytes / 1024)} КиБ — больше 300 КиБ. Выберите другое изображение или уменьшите качество.`);
    }
    return { uri: result.uri, base64: result.base64, width: result.width, height: result.height, bytes };
  } finally {
    // Освобождаем память и при успехе, и при ошибке.
    image?.release();
    context.release();
  }
}
