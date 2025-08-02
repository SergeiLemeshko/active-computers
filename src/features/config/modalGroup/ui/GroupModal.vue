<template>
  <Modal
    :visible="store.modalOpen && store.modalType === 'group'"
    title="Группа"
    :maskClosable="false"
    :ok-button-props="{ disabled: isSubmitDisabled }"
    @ok="onOk"
    @cancel="closeAndReset"
  >
    <Form layout="vertical">
      <FormItem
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
      </FormItem>
      <FormItem label="Группа-родитель">
        <Select
          v-model:value="parentId"
          :options="parentGroupOptions"
          allow-clear
        />
      </FormItem>
    </Form>
  </Modal>
</template>

<script setup lang="ts">
import { Form, Modal, FormItem, Input, Select } from 'ant-design-vue';
import { ref, computed, watch } from 'vue';
import { useConfigStore } from '@/entities/config/model/store';
import type { IGroup, IConfig } from '@/entities/config';

const store = useConfigStore();

const name = ref<string>('');
const parentId = ref<string | undefined>(undefined);
const isSubmitDisabled = ref<boolean>(true);

const handleInputChange = () => {
  isSubmitDisabled.value = name.value.trim().length === 0;
};

// Обновление формы при открытии модального окна
watch(
  () => store.modalGroup,
  (group) => {
    if (group) {
      name.value = group.name;
      parentId.value = findParentId(store.itemsTree, group.id);
    } else {
      name.value = '';
      parentId.value = undefined;
    }
  },
  { immediate: true },
);

// Вычисляем опции для селекта родительских групп
const parentGroupOptions = computed(() => collectGroups(store.itemsTree, store.modalGroup?.id));

const findParentId = (items: Array<IGroup | IConfig>, childId: string): string | undefined => {
  for (const item of items) {
    if (item.type === 'group') {
      if (item.children.some((child) => child.id === childId)) {
        return item.id;
      }
      const found = findParentId(item.children, childId);
      if (found) return found;
    }
  }
  return undefined;
};

const collectGroups = (items: Array<IGroup | IConfig>, excludeId?: string): Array<{ label: string; value: string }> => {
  const result: Array<{ label: string; value: string }> = [];

  for (const item of items) {
    if (item.type === 'group' && item.id !== excludeId) {
      result.push({ label: item.name, value: item.id });
      result.push(...collectGroups(item.children, excludeId));
    }
  }

  return result;
};

const onOk = () => {
  const trimmedName = name.value.trim();

  if (store.modalGroup) {
    // Редактирование
    const updated: IGroup = {
      ...store.modalGroup,
      name: trimmedName,
    };
    store.updateGroup(updated, parentId.value);
  } else {
    // Создание
    const newGroup: IGroup = {
      id: Date.now().toString(),
      name: trimmedName,
      children: [],
      type: 'group',
    };
    store.addGroup(newGroup, parentId.value);
  }

  closeAndReset();
};

const closeAndReset = () => {
  store.closeModal();
  name.value = '';
  parentId.value = undefined;
};
</script>
