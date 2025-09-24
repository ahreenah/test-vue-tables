<script setup lang="ts">
import { getSales, type Sale } from '@/api/sales';
import apiDateToUiDate from '@/utils/apiDatetoUiDate';
import uiDateToApiDate from '@/utils/uiDateToApiDate';
import { onMounted, ref, watch } from 'vue';

const PAGE_SIZE = 10

onMounted(async () => {
  const salesResponse = await fetchData(pagination.value)
  console.log({ salesResponse })
  rows.value = salesResponse.data;
  onRequest({ pagination: { page: 1, rowsPerPage: 10, sortBy: '', descending: '' } })
})



const rows = ref<Sale[]>([])
const loading = ref(false)

const columns = [
  { name: 'country_name', label: 'Страна', field: 'country_name', align: 'left', },
  { name: 'region_name', label: 'Регион', field: 'region_name', align: 'left', },
  { name: 'barcode', label: 'Штрих-код', field: 'barcode', align: 'left', },
  { name: 'date', label: 'Дата', field: 'date', align: 'left', format: apiDateToUiDate },
  { name: 'for_pay', label: 'К оплате', field: 'for_pay', align: 'left' },
  { name: 'total_price', label: 'Итоговая цена', field: 'total_price', align: 'left' },
  { name: 'price_with_disc', label: 'Цена со скидкой', field: 'price_with_disc', align: 'left' },
]

// Pagination state
const pagination = ref({
  sortBy: 'id',
  descending: false,
  page: 1,
  rowsPerPage: 10,
  rowsNumber: 0 // total rows from server
})

// Simulated API request
async function fetchData({ page, rowsPerPage, sortBy, descending }) {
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

async function onRequest(props) {
  loading.value = true

  console.log('requested data', props)
  const { data, total } = await fetchData(props.pagination)
  console.log('loaded data', { data, total })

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
  onRequest({ pagination: { page: 1, rowsPerPage: 10, sortBy: '', descending: '' } })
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
</script>

<template>
  <main>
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
        v-model:pagination="pagination" :rows-per-page-options="[10]" @request="onRequest">
        <template v-slot:loading>
          <q-inner-loading showing color="primary" />
        </template>
      </q-table>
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
}
</style>
