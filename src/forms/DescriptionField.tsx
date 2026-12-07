import { Controller, type Control, type FieldErrors } from 'react-hook-form';
import { Text, TextInput, View } from 'react-native';
import type { ItemFormValues } from './itemSchema.ts';
import { formStyles as s } from './formStyles.ts';
export function DescriptionField({ control, errors, disabled }: {
  control: Control<ItemFormValues>; errors: FieldErrors<ItemFormValues>; disabled: boolean;
}) {
  return <View style={s.field}>
    <Text style={s.label}>Описание</Text>
    <Controller control={control} name="description" render={({ field: { value, onChange, onBlur, ref } }) =>
      <TextInput ref={ref} style={[s.input, s.multiline, errors.description && s.inputError]}
        value={value} onChangeText={onChange} onBlur={onBlur} multiline editable={!disabled}
        accessibilityLabel="Описание" accessibilityHint={errors.description?.message} />
    } />
    {errors.description && <Text style={s.error} accessibilityRole="alert">{errors.description.message}</Text>}
  </View>;
}
