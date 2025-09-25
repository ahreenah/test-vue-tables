import type { QTableProps } from 'quasar'
import { computed, ref, type Ref } from 'vue'

export default function useChart<RowType>(
  columns: NonNullable<QTableProps['columns']>,
  rows: Ref<Array<RowType>>,
) {
  const xChartField = ref(columns[0])
  const yChartField = ref(columns[1])

  const plotData = computed(() =>
    rows.value.map((row) => [
      row[xChartField.value.field as keyof RowType],
      row[yChartField.value.field as keyof RowType],
    ]),
  )

  const possibleYOptions = computed(() => [
    ...new Set(plotData.value.map((plotItem) => plotItem[1])),
  ])

  const chartOptions = computed(() => {
    const formatY = columns.find((column) => column.name === yChartField.value.name)?.format
    const formatX = columns.find((column) => column.name === xChartField.value.name)?.format
    return {
      chart: {
        id: 'vuechart-example',
      },
      xaxis: {
        type: 'category', // important!
        categories: [...new Set(plotData.value.map((plotItem) => plotItem[0]))],
        rotate: 90,
        title: {
          text: xChartField.value.label,
        },
        labels: {
          formatter: (v: unknown) => (formatX ? formatX(v, undefined) : v),
        },
      },
      yaxis: {
        type: 'category', // important!
        categories: [...new Set(plotData.value.map((plotItem) => plotItem[1]))],
        tickAmount: possibleYOptions.value.length + 1,
        labels: {
          formatter: (v: number) =>
            formatY ? formatY(possibleYOptions.value[v], undefined) : possibleYOptions.value[v],
          minWidth: 200,
          maxWidth: 200,
        },
        title: {
          text: yChartField.value.label,
        },
        min: -1,
        max: possibleYOptions.value.length,
      },
    }
  })
  const series = computed(() => {
    return [
      {
        name: 'series-1',
        data: plotData.value.map((plotItem) => [
          (chartOptions.value.xaxis.categories.indexOf(plotItem[0]) + 1) as number,
          chartOptions.value.yaxis.categories.indexOf(plotItem[1]) as number,
        ]),
      },
    ]
  })

  return { series, xChartField, yChartField, chartOptions }
}
