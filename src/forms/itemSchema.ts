import { z } from 'zod';
import type { Variant } from '../lib/variant.ts';
import { campusClock, realDate } from '../lib/clock.ts';
export const phoneSchema = z.string().trim().regex(/^\+7\d{10}$/, 'Введите телефон: +7 и ещё 10 цифр');
// Пустые строки допустимы в черновике; проверка отправки строже.
export const emptyForm = (config: Variant) => ({
  title: '', category: config.categories[0].id, description: '', extra: '',
  foundAt: campusClock().date, detail: '', phone: '', handedToOffice: false,
});
export function createItemSchema(config: Variant, now = new Date()) {
  const clock = campusClock(now);
  return z.strictObject({
    title: z.string().trim().min(3, 'Название: от 3 символов').max(80, 'Название: до 80 символов'),
    category: z.enum(config.categories.map(c => c.id) as [string, ...string[]], { error: 'Выберите категорию своего варианта' }),
    description: z.string().trim().min(5, 'Описание: от 5 символов').max(500, 'Описание: до 500 символов'),
    extra: z.string().trim().min(1, `Укажите: ${config.extraLabel}`).max(80, 'Дополнительное поле: до 80 символов'),
    foundAt: z.string().refine(value => realDate(value) && value >= '2000-01-01' && value <= clock.date,
      'Укажите существующую дату от 2000-01-01 до сегодняшней'),
    detail: z.string().trim().max(80, 'Уточнение: до 80 символов'),
    phone: phoneSchema,
    handedToOffice: z.boolean(),
  }).superRefine((value, ctx) => {
    function issue(path: 'extra' | 'detail' | 'description' | 'handedToOffice', message: string) {
      ctx.addIssue({ code: 'custom', path: [path], message });
    }
    if (config.number === 1 && value.category === 'keys' && !/^\d{3}$/.test(value.extra))
      issue('extra', 'Для ключей укажите комнату из 3 цифр');
    if (config.number === 2 && value.category === 'books' && value.detail.length < 3)
      issue('detail', 'Для книги нужен инвентарный номер от 3 символов');
    if (config.number === 3 && value.category === 'gadgets' && value.description.length < 10)
      issue('description', 'Для гаджета описание не короче 10 символов');
    if (config.number === 4) {
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value.extra)) issue('extra', 'Время: ЧЧ:ММ по часам университета (UTC+5)');
      else if (value.foundAt === clock.date && value.extra > clock.time) issue('extra', 'Время находки ещё не наступило');
    }
    if (config.number === 5 && value.category === 'electronics' && value.detail.length < 2)
      issue('detail', 'Для электроники укажите цвет или модель');
    if (config.number === 6 && value.category === 'documents' && !value.handedToOffice)
      issue('handedToOffice', 'Подтвердите передачу документов в деканат');
  });
}
export type ItemFormValues = z.infer<ReturnType<typeof createItemSchema>>;
