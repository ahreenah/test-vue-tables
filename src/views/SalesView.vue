<script setup lang="ts">
import { getSales } from '@/api/sales';
import { onMounted } from 'vue';

const apiKey = import.meta.env.VITE_API_KEY

onMounted(async () => {
  await getSales()
})
</script>

<template>
  <main>
    sales
    {{ apiKey }}
  </main>
</template>
