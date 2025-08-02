<template>
  <Modal
    :visible="isVisible"
    title="Конфиг"
    :maskClosable="false"
    :ok-button-props="{ disabled: isSubmitDisabled }"
    @ok="onSubmit"
    @cancel="closeAndReset"
  >
    <Form layout="vertical">
      <Form.Item
        label="Название"
        required
      >
        <Input
          v-model:value="name"
          :maxlength="50"
          show-count
          placeholder="Введите название"
          @input="handleInputChange"
        />
      </Form.Item>
      <Form.Item
        label="Выберите колонки"
        required
      >
        <Select
          v-model:value="selectedColumns"
          mode="multiple"
          :options="columnOptions"
        />
      </Form.Item>
      <Form.Item
        label="Выберите группу"
        required
      >
        <Select
          v-model:value="selectedGroupId"
          :options="groupOptions"
        />
      </Form.Item>
    </Form>
  </Modal>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useConfigStore } from '@/entities/config/model/store';
import type { IConfig, IGroup } from '@/entities/config';
import { ALL_COLUMNS } from '@/shared/constants';
import { Modal, Form, Select, Input } from 'ant-design-vue';

const router = useRouter();
const store = useConfigStore();

const name = ref<string>('');
const selectedColumns = ref<string[]>([]);
const selectedGroupId = ref<string>('');
const isSubmitDisabled = ref<boolean>(true);

const isVisible = computed(() => store.modalOpen && store.modalType === 'config');

const handleInputChange = () => {
  isSubmitDisabled.value =
    name.value.trim().length === 0 || selectedGroupId.value === '' || selectedColumns.value.length === 0;
};

const columnOptions = ALL_COLUMNS.map((col) => ({
  label: col.label,
  value: col.id,
}));

const extractAllGroups = (items: Array<IGroup | IConfig>): IGroup[] => {
  return items.flatMap((item) => (item.type === 'group' ? [item, ...extractAllGroups(item.children)] : []));
};

const findGroupByConfigId = (items: Array<IGroup | IConfig>, configId: string): IGroup | null => {
  for (const item of items) {
    if (item.type === 'group') {
      if (item.children.some((child) => child.id === configId)) {
        return item;
      }
      const nested = findGroupByConfigId(item.children, configId);
      if (nested) return nested;
    }
  }
  return null;
};

const groupOptions = computed(() =>
  extractAllGroups(store.itemsTree).map((group) => ({
    label: group.name,
    value: group.id,
  })),
);

watch(
  () => store.modalConfig,
  (config) => {
    name.value = config?.name || '';
    selectedColumns.value = config?.columns ? [...config.columns] : [];

    if (config) {
      const group = findGroupByConfigId(store.itemsTree, config.id);
      selectedGroupId.value = group?.id || '';
    } else {
      selectedGroupId.value = '';
    }
  },
  { immediate: true },
);

const onSubmit = async () => {
  const trimmedName = name.value.trim();

  if (!trimmedName || !selectedGroupId.value) return;

  const newConfig: IConfig = {
    id: store.modalConfig?.id || Date.now().toString(),
    name: trimmedName,
    columns: selectedColumns.value,
    type: 'config',
  };

  if (store.modalConfig) {
    store.updateConfig(newConfig, selectedGroupId.value);
  } else {
    store.addConfig(newConfig, selectedGroupId.value);
  }

  store.setSelectedConfig(newConfig.id);
  // Переключаемся на созданный конфиг
  router.push(`/${newConfig.id}`);
  closeAndReset();
};

const closeAndReset = () => {
  store.closeModal();
  name.value = '';
  selectedColumns.value = [];
  selectedGroupId.value = '';
};

watch(
  [name, selectedGroupId],
  () => {
    handleInputChange();
  },
  { immediate: true },
);
</script>
