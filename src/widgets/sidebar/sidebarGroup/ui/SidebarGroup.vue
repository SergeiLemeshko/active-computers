<template>
  <SubMenu
    v-if="isGroup(item)"
    :key="item.id"
  >
    <template #expandIcon="{ isOpen }">
      <DownOutlined
        v-if="item.children.length"
        :style="{
          fontSize: '10px',
          transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.3s',
        }"
    /></template>
    <template #title>
      <div class="menuItem">
        <FolderOutlined />
        <span class="menuItem__name">{{ item.name }}</span>
        <div>
          <Button
            type="text"
            size="small"
            @click.stop="store.openModal('group', item)"
            style="margin-left: 8px"
            ><EditOutlined
          /></Button>
          <Button
            type="text"
            danger
            size="small"
            @click.stop="deleteGroup(item.id)"
          >
            <DeleteOutlined :style="{ color: 'red' }" />
          </Button>
        </div>
      </div>
    </template>
    <template
      v-for="child in item.children"
      :key="child.id"
    >
      <SidebarGroup :item="child" />
    </template>
  </SubMenu>
  <MenuItem
    v-else
    @click="openOrEdit(item.id)"
  >
    <div class="menuItem">
      <DatabaseOutlined />
      <span class="menuItem__name">{{ item.name }}</span>
      <div>
        <Button
          type="text"
          size="small"
          @click.stop="store.openModal('config', item)"
          ><EditOutlined
        /></Button>
        <Button
          type="text"
          danger
          size="small"
          @click.stop="deleteConfig(item.id)"
        >
          <DeleteOutlined />
        </Button>
      </div>
    </div>
  </MenuItem>
</template>

<script setup lang="ts">
import { useConfigStore } from '@/entities/config/model/store';
import type { IConfig, IGroup } from '@/entities/config';
import { useRouter } from 'vue-router';
import { defineProps } from 'vue';
import SidebarGroup from './SidebarGroup.vue';
import { DownOutlined, DeleteOutlined, EditOutlined, FolderOutlined, DatabaseOutlined } from '@ant-design/icons-vue';
import { Modal, SubMenu, Button, MenuItem } from 'ant-design-vue';

defineProps<{ item: IGroup | IConfig }>();

const store = useConfigStore();
const router = useRouter();

const isGroup = (item: IGroup | IConfig): item is IGroup => {
  return item && typeof item === 'object' && 'children' in item && 'type' in item && item.type === 'group';
};

const openOrEdit = (id: string) => {
  // Поиск по всему дереву, чтобы корректно открывать конфиг
  function findById(groups: Array<IGroup | IConfig>, id: string): IGroup | IConfig | undefined {
    for (const item of groups) {
      if (item.id === id) return item;
      if (item.type === 'group') {
        const found = findById(item.children, id);
        if (found) return found;
      }
    }
    return undefined;
  }
  const item = findById(store.itemsTree, id);
  if (item && 'columns' in item) router.push({ path: `/${id}` });
};

const deleteGroup = (id: string) => {
  Modal.confirm({
    title: 'Удалить группу?',
    content: 'Все конфиги в этой группе также будут удалены.',
    okText: 'Удалить',
    okType: 'danger',
    cancelText: 'Отмена',
    onOk: () => {
      store.removeById(id);
      store.setSelectedConfig('');
      router.push('/');
    },
  });
};

const deleteConfig = (id: string) => {
  Modal.confirm({
    title: 'Удалить конфиг?',
    okText: 'Удалить',
    okType: 'danger',
    cancelText: 'Отмена',
    onOk: () => {
      store.removeById(id);
      // Если удалённый конфиг был выбран, сбрасываем
      if (store.selectedConfig?.id === id) {
        store.setSelectedConfig('');
        router.push('/');
      }
    },
  });
};
</script>

<style lang="scss">
.menuItem {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding-right: 15px;

  &__name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }
}
</style>
