<script setup lang="ts">
import { getSales, type Sale } from '@/api/sales';
import type Pagination from '@/types/Pagination';
import apiDateToUiDate from '@/utils/apiDatetoUiDate';
import uiDateToApiDate from '@/utils/uiDateToApiDate';
import { computed, onMounted, ref, watch } from 'vue';
import ApexChart from "vue3-apexcharts";

const PAGE_SIZE = 10

onMounted(async () => {
  const salesResponse = await fetchData(pagination.value)
  console.log({ salesResponse })
  rows.value = salesResponse.data;
  onRequest({ pagination: { page: 1, rowsPerPage: PAGE_SIZE, sortBy: '', descending: false, rowsNumber: pagination.value.rowsNumber } })
})



const rows = ref<Sale[]>([])
const loading = ref(false)

const columns = [
  { name: 'country_name', label: 'Страна', field: 'country_name', align: 'left' as const, },
  { name: 'region_name', label: 'Регион', field: 'region_name', align: 'left' as const, },
  { name: 'barcode', label: 'Штрих-код', field: 'barcode', align: 'left' as const, },
  { name: 'date', label: 'Дата', field: 'date', align: 'left' as const, format: apiDateToUiDate },
  { name: 'for_pay', label: 'К оплате', field: 'for_pay', align: 'left' as const },
  { name: 'total_price', label: 'Итоговая цена', field: 'total_price', align: 'left' as const },
  { name: 'price_with_disc', label: 'Цена со скидкой', field: 'price_with_disc', align: 'left' as const },
]

// Pagination state
const pagination = ref<Pagination>({
  sortBy: 'id',
  descending: false,
  page: 1,
  rowsPerPage: PAGE_SIZE,
  rowsNumber: 0 // total rows from server
})

// Simulated API request
async function fetchData({ page }: Pagination) {
  // simulate backend API delay
  const salesResponse = await getSales({
    limit: PAGE_SIZE,
    page,
    dateFrom: uiDateToApiDate(dateFrom.value),
    dateTo: uiDateToApiDate(dateTo.value),
  })

  // fake total data
  const total = salesResponse.meta.total

  // generate fake data

  return { data: salesResponse.data, total }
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

interface SaleFilters {
  country: string,
  region: string
}
const filters = ref<SaleFilters>({ country: '', region: '' })


watch([dateFrom, dateTo], () => {
  onRequest({ pagination: { page: 1, rowsPerPage: PAGE_SIZE, sortBy: '', descending: false, rowsNumber: pagination.value.rowsPerPage } })
})

function rowFilterFunction(sale: Sale): boolean {
  // move here logic from filterRecords to filter one record
  if ((filters.value.country === '') || (sale.country_name.toLocaleLowerCase().includes(filters.value.country.toLocaleLowerCase()))) {
    if ((filters.value.region === '') || (sale.region_name.toLocaleLowerCase().includes(filters.value.region.toLocaleLowerCase()))) {
      return true
    }
  }
  return false
}

const xChartField = ref(columns[0])
const yChartField = ref(columns[1])

const plotData = computed(() => rows.value.map(row => [
  row[xChartField.value.field as keyof Sale], row[yChartField.value.field as keyof Sale]
]))

const possibleYOptions = computed(() => (
  [...new Set(plotData.value.map(plotItem => plotItem[1]))]
))

const chartOptions = computed(() => ({
  chart: {
    id: "vuechart-example",
  },
  xaxis: {
    type: "category", // important!
    categories: [...new Set(plotData.value.map(plotItem => plotItem[0]))],
    rotate: 90,
    title: {
      text: xChartField.value.label,
    },
  },
  yaxis: {
    type: "category", // important!
    categories: [...new Set(plotData.value.map(plotItem => plotItem[1]))],
    tickAmount: possibleYOptions.value.length + 1,
    labels: {
      formatter: (v: number) => possibleYOptions.value[v] ? String(possibleYOptions.value[v])?.substring(0, 20) : '',
      minWidth: 200,
      maxWidth: 200,
    },
    title: {
      text: yChartField.value.label,
    },
    min: -1,
    max: possibleYOptions.value.length,
  }
}));
const series = computed(() => [
  {
    name: "series-1",
    data: plotData.value.map(plotItem => ([
      chartOptions.value.xaxis.categories.indexOf(plotItem[0]) + 1 as number,
      chartOptions.value.yaxis.categories.indexOf(plotItem[1]) as number
    ])),
  },
],)
</script>

<template>
  <main class="statistics">
    <div class="filters-and-table">
      <q-form class="filters-cols">
        <div class="filters-col">
          <q-input filled v-model="dateFrom" label="С">
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="dateFrom" mask="DD.MM.YYYY">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
          <q-input filled v-model="dateTo" label="По">
            <template v-slot:append>
              <q-icon name="event" class="cursor-pointer">
                <q-popup-proxy cover transition-show="scale" transition-hide="scale">
                  <q-date v-model="dateTo" mask="DD.MM.YYYY">
                    <div class="row items-center justify-end">
                      <q-btn v-close-popup label="Close" color="primary" flat />
                    </div>
                  </q-date>
                </q-popup-proxy>
              </q-icon>
            </template>
          </q-input>
        </div>
        <div class="filters-col">
          <q-input filled v-model="filters.country" label="Страна" />
          <q-input filled v-model="filters.region" label="Регион" />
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
