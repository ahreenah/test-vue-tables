<script setup lang="ts">
import { getIncomes, type Income } from '@/api/incomes';
import DatePicker from '@/components/DatePicker.vue';
import type Pagination from '@/types/Pagination';
import apiDateToUiDate from '@/utils/apiDatetoUiDate';
import uiDateToApiDate from '@/utils/uiDateToApiDate';
import useChart from '@/utils/useChart';
import { onMounted, ref, watch } from 'vue';
import ApexChart from "vue3-apexcharts";

const PAGE_SIZE = 10

onMounted(async () => {
  const ordersResponse = await fetchData(pagination.value)
  rows.value = ordersResponse.data;
  onRequest({ pagination: { page: 1, rowsPerPage: PAGE_SIZE, sortBy: '', descending: false, rowsNumber: pagination.value.rowsNumber } })
})



const rows = ref<Income[]>([])
const loading = ref(false)

const columns = [
  { name: 'income_id', label: 'ID прихода', field: 'income_id', align: 'left' as const },
  { name: 'number', label: 'Номер', field: 'number', align: 'left' as const },
  { name: 'quantity', label: 'Количество', field: 'quantity', align: 'left' as const, },
  { name: 'total_price', label: 'Итоговая цена', field: 'total_price', align: 'left' as const },
  { name: 'date_close', label: 'Дата закрытия', field: 'date_close', align: 'left' as const, format: apiDateToUiDate, },
  { name: 'date', label: 'Дата', field: 'date', align: 'left' as const, format: apiDateToUiDate },

  { name: 'barcode', label: 'Штрих-код', field: 'barcode', align: 'left' as const, },
  { name: 'warehouse_name', label: 'Название склада', field: 'warehouse_name', align: 'left' as const, },
  { name: 'nm_id', label: 'NM ID', field: 'nm_id', align: 'left' as const, },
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
  const ordersResponse = await getIncomes({
    limit: PAGE_SIZE,
    page,
    dateFrom: uiDateToApiDate(dateFrom.value),
    dateTo: uiDateToApiDate(dateTo.value),
  })

  const total = ordersResponse.meta.total

  return { data: ordersResponse.data, total }
}

async function onRequest(props: { pagination: Pagination }) {
  loading.value = true

  const { data, total } = await fetchData(props.pagination)

  rows.value = data
  pagination.value.rowsNumber = total
  pagination.value.page = props.pagination.page;
  loading.value = false
}

const dateFrom = ref('01.09.2025')
const dateTo = ref('23.09.2025')

interface IncomeFilters {
  barcode: string,
  warehouse: string
}
const filters = ref<IncomeFilters>({ barcode: '', warehouse: '' })


watch([dateFrom, dateTo], () => {
  onRequest({ pagination: { page: 1, rowsPerPage: PAGE_SIZE, sortBy: '', descending: false, rowsNumber: pagination.value.rowsPerPage } })
})

function rowFilterFunction(order: Income): boolean {
  if ((filters.value.barcode === '') || (String(order.barcode).includes(filters.value.barcode))) {
    if ((filters.value.warehouse === '') || (order.warehouse_name.toLocaleLowerCase().includes(filters.value.warehouse.toLocaleLowerCase()))) {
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
          <DatePicker v-model="dateFrom" label="С" />
          <DatePicker v-model="dateTo" label="По" />
        </div>
        <div class="filters-col">
          <q-input filled v-model="filters.warehouse" label="Название склада" />
          <q-input filled v-model="filters.barcode" label="Штрих-код" />
        </div>
      </q-form>
      <q-table title="Доходы" :rows="rows.filter(rowFilterFunction)" :columns="columns" row-key="id" :loading="loading"
        v-model:pagination="pagination" :rows-per-page-options="[PAGE_SIZE]" @request="onRequest">
        <template v-slot:loading>
          <q-inner-loading showing color="primary" />
        </template>
      </q-table>
    </div>
    <div class="chart-wrapper">
      <ApexChart type="scatter" :options="chartOptions" :series="series"></apexchart>
      <q-form style="margin-left: 30px;">
        <q-select label="Ось Y" :options="columns" v-model="yChartField" option-label="label" />
        <q-select label="Ось X" :options="columns" v-model="xChartField" option-label="label" />
      </q-form>
    </div>
  </main>
</template>

<style scoped lang="css"></style>
