import { phoneSchema } from '../forms/itemSchema.ts';
export const PHONE_KEY = 'lost-found-reporter-phone-v1';
export type SecurePort = {
  available(): Promise<boolean>; get(key: string): Promise<string | null>;
  set(key: string, value: string): Promise<void>; remove(key: string): Promise<void>;
};
export function createPhoneStore(port: SecurePort) {
  return {
    async load(): Promise<string | null> {
      if (!await port.available()) return null;
      const value = await port.get(PHONE_KEY);
      if (!value) return null;
      if (phoneSchema.safeParse(value).success) return value;
      await port.remove(PHONE_KEY); return null;
    },
    async save(phone: string): Promise<void> {
      const checked = phoneSchema.safeParse(phone);
      if (!checked.success) throw new Error(checked.error.issues[0].message);
      if (!await port.available()) throw new Error('В браузере номер не сохраняется. Откройте приложение на телефоне.');
      await port.set(PHONE_KEY, checked.data);
    },
    async clear(): Promise<void> { if (await port.available()) await port.remove(PHONE_KEY); },
  };
}
