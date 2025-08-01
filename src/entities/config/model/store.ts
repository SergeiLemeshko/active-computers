import { defineStore } from 'pinia';
import { ref, type Ref } from 'vue';
import { saveTree, getTree } from '@/shared/utils/db';
import type { IConfig, IGroup, TreeItem } from '@/entities/config';

export const useConfigStore = defineStore('store', () => {
  const itemsTree: Ref<TreeItem[]> = ref([]);

  // Хранит ыбранный конфиг
  const selectedConfig = ref<IConfig | null>(null);
  // Состояние модального окна
  const modalGroup = ref<IGroup | null>(null);
  const modalConfig = ref<IConfig | null>(null);
  const modalType = ref<'group' | 'config' | null>(null);
  const modalOpen = ref(false);

  // Выбрать конфиг по id
  const setSelectedConfig = (id: string) => {
    selectedConfig.value = findConfigById(id);
  };

  const load = async () => {
    const loaded = await getTree();

    itemsTree.value = loaded.map((item): TreeItem => {
      if ('children' in item) {
        return {
          ...(item as IGroup),
          type: 'group',
        };
      } else {
        return {
          ...(item as IConfig),
          type: 'config',
        };
      }
    });
  };

  const findGroupById = (groups: TreeItem[], id: string): IGroup | null => {
    for (const item of groups) {
      if (item.type === 'group') {
        if (item.id === id) return item;
        const found = findGroupById(item.children, id);
        if (found) return found;
      }
    }
    return null;
  };

  // Поиск конфига по ID
  const findConfigById = (id: string): IConfig | null => {
    const search = (nodes: TreeItem[]): IConfig | null => {
      for (const item of nodes) {
        if (item.id === id && item.type === 'config') return item;
        if (item.type === 'group') {
          const found = search(item.children);
          if (found) return found;
        }
      }
      return null;
    };
    return search(itemsTree.value);
  };

  // Поиск ID родителя по ID элемента
  const findParentId = (groups: TreeItem[], id: string): string | undefined => {
    for (const item of groups) {
      if (item.type === 'group') {
        if (item.children.some((child) => child.id === id)) {
          return item.id;
        }
        const found = findParentId(item.children, id);
        if (found) return found;
      }
    }
    return undefined;
  };

  // Добавление новой группы
  const addGroup = (newGroup: IGroup, parentId?: string) => {
    if (parentId) {
      const parent = findGroupById(itemsTree.value, parentId);
      if (parent) {
        parent.children.push(newGroup);
      }
    } else {
      itemsTree.value.push(newGroup);
    }
    saveTree(itemsTree.value);
  };

  // Добавление нового конфига
  const addConfig = (newConfig: IConfig, parentGroupId?: string) => {
    if (!newConfig.type) {
      newConfig.type = 'config';
    }

    if (parentGroupId) {
      const parent = findGroupById(itemsTree.value, parentGroupId);
      if (parent) {
        parent.children.push(newConfig);
        saveTree(itemsTree.value);
        return;
      }
    }

    itemsTree.value.push(newConfig);
    saveTree(itemsTree.value);
  };

  // Удаление элемента (группы или конфига) по ID
  const removeById = (id: string, nodes: TreeItem[] = itemsTree.value): boolean => {
    for (let i = 0; i < nodes.length; i++) {
      const item = nodes[i];
      if (item.id === id) {
        nodes.splice(i, 1);
        saveTree(itemsTree.value);
        return true;
      }
      if (item.type === 'group' && removeById(id, item.children)) {
        return true;
      }
    }
    return false;
  };

  // Обновление группы
  const updateGroup = (updated: IGroup, newParentId?: string) => {
    const currentParentId = findParentId(itemsTree.value, updated.id);

    if (currentParentId === newParentId) {
      const group = findGroupById(itemsTree.value, updated.id);
      if (group) {
        group.name = updated.name;
        saveTree(itemsTree.value);
      }
    } else {
      removeById(updated.id);
      addGroup(updated, newParentId);
    }
  };

  // Обновление конфига
  const updateConfig = (updated: IConfig, newParentId?: string) => {
    const currentParentId = findParentId(itemsTree.value, updated.id);

    if (currentParentId === newParentId) {
      const config = findConfigById(updated.id);
      if (config) {
        Object.assign(config, updated);
        saveTree(itemsTree.value);
      }
    } else {
      removeById(updated.id);
      addConfig(updated, newParentId);
    }
  };

  // Открыть модальное окно
  const openModal = (type: 'group' | 'config', item: IGroup | IConfig | null = null) => {
    modalType.value = type;
    modalOpen.value = true;

    if (type === 'group') {
      modalGroup.value = item as IGroup;
    } else {
      modalConfig.value = item as IConfig;
    }
  };

  // Закрыть модалку
  const closeModal = () => {
    modalType.value = null;
    modalOpen.value = false;
    modalGroup.value = null;
    modalConfig.value = null;
  };

  return {
    itemsTree,
    selectedConfig,
    modalGroup,
    modalConfig,
    modalType,
    modalOpen,
    load,
    addGroup,
    addConfig,
    removeById,
    updateGroup,
    updateConfig,
    openModal,
    closeModal,
    setSelectedConfig,
    findGroupById,
    findConfigById,
    findParentId,
  };
});
