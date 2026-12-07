export const MAX_SIDE = 800;
export const MAX_BYTES = 300 * 1024;
export type PhotoSource = 'camera' | 'gallery';
export type PickedPhoto = { uri: string; width: number; height: number };
export type PreparedPhoto = PickedPhoto & { base64: string; bytes: number };
export type Photo = { base64: string; width: number; height: number; bytes: number };
export type PhotoPayload = { base64: string };
export type PickResult = { kind: 'picked'; asset: PickedPhoto } | { kind: 'cancelled' } | { kind: 'denied'; canAskAgain: boolean };
export type Permission = { granted: boolean; canAskAgain: boolean };
export type PickerPort = {
  cameraPermission(): Promise<Permission>;
  requestCamera(): Promise<Permission>;
  launch(source: PhotoSource): Promise<{ canceled: boolean; assets: PickedPhoto[] | null }>;
};
// Законченный пример: пропорции сохраняются, маленькое изображение не увеличивается.
export function fitInside(width: number, height: number) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) throw new Error('Не удалось определить размер изображения');
  const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}
