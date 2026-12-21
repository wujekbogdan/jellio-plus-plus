import type { FC } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type { ConfigFormType } from '@/components/configForm/formSchema.tsx';
import { Checkbox } from '@/components/ui/checkbox.tsx';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form.tsx';

interface Props {
  form: UseFormReturn<ConfigFormType>;
}

export const OriginalFileStreamField: FC<Props> = ({ form }) => {
  return (
    <FormField
      control={form.control}
      name="originalFileStreamEnabled"
      render={({ field }) => (
        <FormItem className="flex items-center justify-between rounded-lg border p-2">
          <div>
            <FormLabel className="text-base">Original file stream</FormLabel>
            <FormDescription>
              Add an "Original file" stream that plays the file as it is, with
              every audio and subtitle track, so the player can switch between
              them. Some devices cannot play every file directly; the other
              streams stay available as a fallback.
            </FormDescription>
          </div>
          <FormControl>
            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
