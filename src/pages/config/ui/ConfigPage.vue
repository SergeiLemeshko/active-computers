<template>
  <Table
    v-if="columns.length"
    :columns="columns"
    :data-source="configData"
    row-key="id"
  />
  <Empty
    v-else
    :description="emptyDescription"
  />
</template>

<script setup lang="ts">
import { onMounted, computed } from 'vue';
import { Table, Empty } from 'ant-design-vue';
import { useConfigStore } from '@/entities/config/model/store';
import { useConfigData } from '@/features/config/loadConfig';

const store = useConfigStore();
const { configData, columns } = useConfigData();

const emptyDescription = computed(() => (store.itemsTree.length === 0 ? 'Создайте группу' : 'Выберите конфиг'));

onMounted(() => {
  store.load();
});
</script>
