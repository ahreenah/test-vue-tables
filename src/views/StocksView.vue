<script setup lang="ts">
import { getStocks, type Stock } from '@/api/stocks';
import DatePicker from '@/components/DatePicker.vue';
import type Pagination from '@/types/Pagination';
import apiDateToUiDate from '@/utils/apiDatetoUiDate';
import formatBoolean from '@/utils/formatBoolean';
import formatDiscount from '@/utils/formatDiscount';
import uiDateToApiDate from '@/utils/uiDateToApiDate';
import useChart from '@/utils/useChart';
import { onMounted, ref, watch } from 'vue';
import ApexChart from "vue3-apexcharts";

const PAGE_SIZE = 10

onMounted(async () => {
  const stocksResponse = await fetchData(pagination.value)
  rows.value = stocksResponse.data;
  onRequest({ pagination: { page: 1, rowsPerPage: PAGE_SIZE, sortBy: '', descending: false, rowsNumber: pagination.value.rowsNumber } })
})



const rows = ref<Stock[]>([])
const loading = ref(false)

const columns = [
  { name: 'is_supply', label: 'Поставка', field: 'is_supply', align: 'left' as const, format: formatBoolean },
  { name: 'is_realization', label: 'Реализация', field: 'is_realization', align: 'left' as const, format: formatBoolean },
  { name: 'quantity_full', label: 'Полное количество', field: 'quantity_full', align: 'left' as const, },
  { name: 'barcode', label: 'Штрих-код', field: 'barcode', align: 'left' as const, },
  { name: 'date', label: 'Дата', field: 'date', align: 'left' as const, format: apiDateToUiDate },
  { name: 'price', label: 'Цена', field: 'price', align: 'left' as const },
  { name: 'in_way_to_client', label: 'В пути к клиенту', field: 'in_way_to_client', align: 'left' as const },
  { name: 'in_way_from_client', label: 'В пути от клиента', field: 'in_way_from_client', align: 'left' as const },
  { name: 'sc_code', label: 'SC код', field: 'sc_code', align: 'left' as const, },
  { name: 'discount', label: 'Скидка', field: 'discount', align: 'left' as const, format: formatDiscount },
  { name: 'warehouse_name', label: 'Склад', field: 'warehouse_name', align: 'left' as const },
]

// Pagination state
const pagination = ref<Pagination>({
  sortBy: null,
  descending: false,
  page: 1,
  rowsPerPage: PAGE_SIZE,
  rowsNumber: 0
})

async function fetchData({ page }: Pagination) {
  const stocksResponse = await getStocks({
    limit: PAGE_SIZE,
    page,
    dateFrom: uiDateToApiDate(dateFrom.value),
  })

  const total = stocksResponse.meta.total

  return { data: stocksResponse.data, total }
}

async function onRequest(props: { pagination: Pagination }) {
  loading.value = true

  const { data, total } = await fetchData(props.pagination)

  rows.value = data
  pagination.value.rowsNumber = total
  pagination.value.page = props.pagination.page;
  loading.value = false
}

const today = new Date()

const dateFrom = ref(today.toLocaleDateString('ru-RU'))

interface StockFilters {
  barcode: string,
  warehouse: string
}
const filters = ref<StockFilters>({ barcode: '', warehouse: '' })


watch([dateFrom], () => {
  onRequest({ pagination: { page: 1, rowsPerPage: PAGE_SIZE, sortBy: '', descending: false, rowsNumber: pagination.value.rowsPerPage } })
})

function rowFilterFunction(stock: Stock): boolean {
  // move here logic from filterRecords to filter one record
  if ((filters.value.barcode === '') || (String(stock.barcode).includes(filters.value.barcode))) {
    if ((filters.value.warehouse === '') || (stock.warehouse_name.toLocaleLowerCase().includes(filters.value.warehouse.toLocaleLowerCase()))) {
      return true
    }
  }
  return false
}

const { xChartField, yChartField, chartOptions, series } = useChart(columns, rows)

</script>

<template>
  <main class="statistics">
    <div class="filters-and-table">
      <q-form class="filters-cols">
        <div class="filters-col">
          <DatePicker v-model="dateFrom" label="Дата" disabled />
          <span>Доступны данные только за текущий день</span>
        </div>
        <div class="filters-col">
          <q-input filled v-model="filters.warehouse" label="Склад" />
          <q-input filled v-model="filters.barcode" label="Штрих-код" />
        </div>
      </q-form>
      <q-table title="Склады" :rows="rows.filter(rowFilterFunction)" :columns="columns" row-key="id" :loading="loading"
        v-model:pagination="pagination" :rows-per-page-options="[PAGE_SIZE]" @request="onRequest">
        <template v-slot:loading>
          <q-inner-loading showing color="primary" />
        </template>
      </q-table>
    </div>
    <div>
      <ApexChart width="700" type="scatter" :options="chartOptions" :series="series"></apexchart>
      <q-form style="margin-left: 30px;">
        <q-select label="Ось Y" :options="columns" v-model="yChartField" option-label="label" />
        <q-select label="Ось X" :options="columns" v-model="xChartField" option-label="label" />
      </q-form>
    </div>
  </main>
</template>

<style scoped lang="css"></style>
