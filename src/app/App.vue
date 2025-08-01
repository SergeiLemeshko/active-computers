<template>
  <Layout class="layout">
    <LayoutSider
      class="layout__sidebar"
      width="500"
    >
      <Button
        block
        type="primary"
        @click="store.openModal('group', null)"
        >Добавить группу</Button
      >
      <Button
        block
        type="primary"
        class="layout__sidebar-button"
        @click="store.openModal('config', null)"
        >Добавить конфиг</Button
      >
      <SidebarPanel />
    </LayoutSider>
    <LayoutContent class="layout__content">
      <router-view />
    </LayoutContent>

    <GroupModal />
    <ConfigModal />
  </Layout>
</template>

<script setup lang="ts">
import SidebarPanel from '@/widgets/sidebar/sidebarPanel/ui/SidebarPanel.vue';
import GroupModal from '@/features/config/modalGroup/ui/GroupModal.vue';
import ConfigModal from '@/features/config/modalConfig/ui/ConfigModal.vue';
import { useConfigStore } from '@/entities/config/model/store';
import { Layout, LayoutSider, LayoutContent, Button } from 'ant-design-vue';

const store = useConfigStore();
</script>

<style lang="scss">
.layout {
  height: 100vh;

  &__sidebar {
    padding: 12px;

    &-button {
      margin: 8px 0px 12px 0px;
    }
  }

  &__content {
    padding: 24px;
  }
}
</style>
