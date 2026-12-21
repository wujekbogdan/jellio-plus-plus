import { useEffect } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { catalogSortOrders } from '@/components/configForm/catalogSortOrder';
import type { ConfigFormType } from '@/components/configForm/formSchema';
import { sortOrdersFromServer } from '@/components/configForm/serverConfig';
import { getConfigFromServer } from '@/services/backendService';
import type { Library } from '@/types';

const STORAGE_KEY = 'jelliopp_config';

const storedConfigSchema = z.object({
  libraries: z
    .array(
      z.object({
        key: z.string(),
        name: z.string(),
        type: z.string(),
      }),
    )
    .optional(),
  sortOrders: z.record(z.string(), z.enum(catalogSortOrders)).optional(),
  jellyseerrEnabled: z.boolean().optional(),
  jellyseerrUrl: z.string().optional(),
  jellyseerrApiKey: z.string().optional(),
  publicBaseUrl: z.string().optional(),
});

type StoredConfig = z.infer<typeof storedConfigSchema>;

const withoutDashes = (id: string) => id.replace(/-/g, '');

const librariesSelectedOnServer = (
  selectedIds: string[],
  availableLibraries: Library[],
) =>
  selectedIds.flatMap((id) =>
    availableLibraries.filter(
      (library) => withoutDashes(library.key) === withoutDashes(id),
    ),
  );

const stripTrailingSlash = (url: string) => url.replace(/\/+$/, '');

export const useConfigStorage = (
  form: UseFormReturn<ConfigFormType>,
  accessToken?: string,
  availableLibraries?: Library[],
) => {
  // Load config from localStorage and server on mount
  useEffect(() => {
    const loadConfig = async () => {
      try {
        // First try localStorage (faster)
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const result = storedConfigSchema.safeParse(JSON.parse(stored));
          if (result.success) {
            const config = result.data;
            if (config.libraries) {
              form.setValue('libraries', config.libraries);
            }
            if (config.sortOrders) {
              form.setValue('sortOrders', config.sortOrders);
            }
            if (config.jellyseerrEnabled !== undefined) {
              form.setValue('jellyseerrEnabled', config.jellyseerrEnabled);
            }
            if (config.jellyseerrUrl) {
              form.setValue('jellyseerrUrl', config.jellyseerrUrl);
            }
            if (config.jellyseerrApiKey) {
              form.setValue('jellyseerrApiKey', config.jellyseerrApiKey);
            }
            if (config.publicBaseUrl) {
              form.setValue('publicBaseUrl', config.publicBaseUrl);
            }
          }
        }

        // Then try server config (may override localStorage)
        if (accessToken) {
          const serverConfig = await getConfigFromServer({
            token: accessToken,
          });
          if (serverConfig.jellyseerrEnabled !== undefined) {
            form.setValue('jellyseerrEnabled', serverConfig.jellyseerrEnabled);
          }
          if (serverConfig.jellyseerrUrl) {
            form.setValue('jellyseerrUrl', serverConfig.jellyseerrUrl);
          }
          if (serverConfig.jellyseerrApiKey) {
            form.setValue('jellyseerrApiKey', serverConfig.jellyseerrApiKey);
          }
          if (serverConfig.publicBaseUrl) {
            form.setValue('publicBaseUrl', serverConfig.publicBaseUrl);
          }
          if (serverConfig.originalFileStreamEnabled !== undefined) {
            form.setValue(
              'originalFileStreamEnabled',
              serverConfig.originalFileStreamEnabled,
            );
          }
          if (serverConfig.catalogSortOrders?.length) {
            form.setValue(
              'sortOrders',
              sortOrdersFromServer(serverConfig.catalogSortOrders),
            );
          }
          if (serverConfig.selectedLibraries && availableLibraries) {
            const selectedLibraries = librariesSelectedOnServer(
              serverConfig.selectedLibraries,
              availableLibraries,
            );

            if (selectedLibraries.length > 0) {
              form.setValue('libraries', selectedLibraries);
            }
          }
        }
      } catch (error) {
        console.error('Failed to load config:', error);
      }
    };

    void loadConfig();
  }, [form, accessToken, availableLibraries]);

  // Save config to localStorage
  const saveConfig = () => {
    try {
      const values = form.getValues();
      const config: StoredConfig = {
        libraries: values.libraries,
        sortOrders: values.sortOrders,
        jellyseerrEnabled: values.jellyseerrEnabled,
        jellyseerrUrl: stripTrailingSlash(values.jellyseerrUrl ?? ''),
        jellyseerrApiKey: values.jellyseerrApiKey,
        publicBaseUrl: stripTrailingSlash(values.publicBaseUrl ?? ''),
      };

      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
      return true;
    } catch (error) {
      console.error('Failed to save config to localStorage:', error);
      return false;
    }
  };

  return { saveConfig };
};
