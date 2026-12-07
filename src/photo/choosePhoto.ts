import type { PhotoSource, PickerPort, PickResult } from './contracts.ts';
// Вызывается только из обработчика нажатия: выбор не начинается при открытии экрана.
export async function choosePhoto(source: PhotoSource, port: PickerPort): Promise<PickResult> {
  if (source === 'camera') {
    let permission = await port.cameraPermission();
    // Системный запрос показываем один раз и только если система ещё разрешает спросить.
    if (!permission.granted && permission.canAskAgain) permission = await port.requestCamera();
    // Без разрешения камера не открывается; экран предложит галерею, а при окончательном отказе — настройки.
    if (!permission.granted) return { kind: 'denied', canAskAgain: permission.canAskAgain };
  }
  // Галерея открывается сразу: системный выбор одного снимка сам даёт доступ к этому файлу,
  // полный доступ к медиатеке не запрашивается.
  const result = await port.launch(source);
  // Отмена — не ошибка: прежний выбор и сохранённое фото остаются.
  if (result.canceled) return { kind: 'cancelled' };
  const asset = result.assets?.[0];
  if (!asset) throw new Error('Изображение не получено. Повторите выбор.');
  // Дальше передаём только адрес локального файла и размеры, без остальных полей результата выбора.
  return { kind: 'picked', asset: { uri: asset.uri, width: asset.width, height: asset.height } };
}
