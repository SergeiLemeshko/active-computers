import { ref, computed, watch } from 'vue';
import axios from 'axios';
import { useRoute } from 'vue-router';
import { useConfigStore } from '@/entities/config/model/store';
import { API_URL, ALL_COLUMNS } from '@/shared/constants';
import type { IConfig } from '@/entities/config';
import type { TableColumnType } from 'ant-design-vue';

export function useConfigData() {
  const route = useRoute();
  const store = useConfigStore();

  const configData = ref<IConfig[]>([]);

  const configId = computed(() => String(route.params.configId ?? ''));

  const columns = computed<TableColumnType[]>(() => {
    const config = store.selectedConfig;

    if (!config) return [];

    return config.columns.map((columnId) => {
      const columnMeta = ALL_COLUMNS.find((col) => col.id === columnId);
      return {
        title: columnMeta?.label ?? columnId,
        dataIndex: columnMeta?.id ?? columnId,
        key: columnMeta?.id ?? columnId,
      };
    });
  });

  watch(
    configId,
    async (id) => {
      if (!id) return;

      try {
        const response = await axios.get(API_URL);
        configData.value = response.data;
        store.setSelectedConfig(id);
      } catch (error) {
        console.error('Ошибка загрузки конфигурации:', error);
        configData.value = [];
      }
    },
    { immediate: true },
  );

  return {
    configData,
    columns,
  };
}
