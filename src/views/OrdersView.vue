<script setup lang="ts">
import { getOrders, type Order } from '@/api/orders';
import DatePicker from '@/components/DatePicker.vue';
import type Pagination from '@/types/Pagination';
import apiDateTimeToUiDateTime from '@/utils/apiDateTimeToUiDateTime';
import apiDateToUiDate from '@/utils/apiDatetoUiDate';
import formatBoolean from '@/utils/formatBoolean';
import formatDiscount from '@/utils/formatDiscount';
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



const rows = ref<Order[]>([])
const loading = ref(false)

const columns = [
  { name: 'is_cancel', label: 'Отменен', field: 'is_cancel', align: 'left' as const, format: formatBoolean },
  { name: 'cancel_dt', label: 'Дата отмены', field: 'cancel_dt', align: 'left' as const, format: apiDateToUiDate },
  { name: 'oblast', label: 'Область', field: 'oblast', align: 'left' as const, },
  { name: 'barcode', label: 'Штрих-код', field: 'barcode', align: 'left' as const, },
  { name: 'date', label: 'Дата и время', field: 'date', align: 'left' as const, format: apiDateTimeToUiDateTime },
  { name: 'total_price', label: 'Итоговая цена', field: 'total_price', align: 'left' as const },
  { name: 'discount_percent', label: 'Скидка', field: 'discount_percent', align: 'left' as const, format: formatDiscount },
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
  const ordersResponse = await getOrders({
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

const dateFrom = ref('23.09.2025')
const dateTo = ref('23.09.2025')

interface OrderFilters {
  barcode: string,
  oblast: string
}
const filters = ref<OrderFilters>({ barcode: '', oblast: '' })


watch([dateFrom, dateTo], () => {
  onRequest({ pagination: { page: 1, rowsPerPage: PAGE_SIZE, sortBy: '', descending: false, rowsNumber: pagination.value.rowsPerPage } })
})

function rowFilterFunction(order: Order): boolean {
  // move here logic from filterRecords to filter one record
  if ((filters.value.barcode === '') || (String(order.barcode).includes(filters.value.barcode))) {
    if ((filters.value.oblast === '') || (order.oblast.toLocaleLowerCase().includes(filters.value.oblast.toLocaleLowerCase()))) {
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
          <q-input filled v-model="filters.oblast" label="Область" />
          <q-input filled v-model="filters.barcode" label="Штрих-код" />
        </div>
      </q-form>
      <q-table title="Продажи" :rows="rows.filter(rowFilterFunction)" :columns="columns" row-key="id" :loading="loading"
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

<style scoped lang="css">
.filters-cols {
  display: flex;
  flex-direction: row;
  gap: 12px;
  width: 100%;
}

.filters-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
  flex: 1;
}

.filters-and-table {
  display: flex;
  flex-direction: column;
  gap: 24px;
  width: calc(100% - 760px);
}

.statistics {
  display: flex;
  justify-content: space-between;
}
</style>
