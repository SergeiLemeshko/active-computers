<template>
  <Menu
    mode="inline"
    v-model:openKeys="openKeys"
    @onOpenChange="handleOpenChange"
  >
    <SidebarGroup
      v-for="item in store.itemsTree"
      :key="item.id"
      :item="item"
    />
  </Menu>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useConfigStore } from '@/entities/config/model/store';
import SidebarGroup from '@/widgets/sidebar/sidebarGroup/ui/SidebarGroup.vue';
import { Menu } from 'ant-design-vue';

const store = useConfigStore();

const openKeys = ref<string[]>([]);

const handleOpenChange = (keys: string[]) => {
  // Оставляем только последнее измененное значение
  const latestOpenKey =
    keys.find((key) => !openKeys.value.includes(key)) || openKeys.value.find((key) => !keys.includes(key));

  if (latestOpenKey) {
    openKeys.value = keys.includes(latestOpenKey) ? [latestOpenKey] : [];
  }
};
</script>
