import type { UseFormSetError } from 'react-hook-form';
import type { ItemFormValues } from './itemSchema.ts';
import { isFieldName } from './contracts.ts';
import { ApiError, createItem } from '../api/client.ts';
import type { Item } from '../lib/types.ts';
export async function submitReport(values: ItemFormValues, setError: UseFormSetError<ItemFormValues>): Promise<Item | null> {
  try { return await createItem(values); }
  catch (error) {
    const fields = error instanceof ApiError ? error.fieldErrors : {};
    let assigned = false;
    for (const [key, message] of Object.entries(fields)) {
      if (isFieldName(key) && message) {
        setError(key, { type: 'server', message }); assigned = true;
      }
    }
    if (!assigned) setError('root.server', { type: 'server', message: error instanceof Error ? error.message : 'Не удалось отправить заявку' });
    return null;
  }
}
