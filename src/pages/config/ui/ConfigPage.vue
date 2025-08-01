<template>
  <Table
    v-if="columns.length"
    :columns="columns"
    :data-source="configData"
    row-key="id"
  />
  <Empty
    v-else
    description="Нет данных"
  />
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { Table, Empty } from 'ant-design-vue';

import { useConfigStore } from '@/entities/config/model/store';
import { useConfigData } from '@/features/config/loadConfig';

const store = useConfigStore();
const { configData, columns } = useConfigData();

onMounted(() => {
  store.load();
});
</script>
