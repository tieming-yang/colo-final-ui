<script setup lang="ts">
import { computed } from 'vue'
import type {
  ApexAxisChartSeries,
  ApexChart,
  ApexNonAxisChartSeries,
  ApexOptions,
  ApexYAxis
} from 'apexcharts'
import VueApexCharts from 'vue3-apexcharts'

type ChartSeries = ApexAxisChartSeries | ApexNonAxisChartSeries

const props = withDefaults(defineProps<{
  type: ApexChart['type']
  series: ChartSeries
  options?: ApexOptions
  width?: string | number
  height?: string | number
}>(), {
  options: () => ({}),
  width: '100%',
  height: '100%'
})

const baseOptions: ApexOptions = {
  chart: {
    animations: { enabled: true, speed: 360 },
    fontFamily: 'inherit',
    foreColor: 'var(--ui-text-muted)',
    parentHeightOffset: 0,
    toolbar: { show: false },
    zoom: { enabled: false }
  },
  dataLabels: {
    enabled: false
  },
  fill: {
    opacity: 1
  },
  grid: {
    borderColor: 'var(--ui-border-muted)',
    strokeDashArray: 4,
    padding: {
      left: 0,
      right: 0,
      top: 0,
      bottom: 0
    }
  },
  legend: {
    show: false
  },
  markers: {
    size: 0
  },
  states: {
    active: {
      filter: {
        type: 'none'
      }
    },
    hover: {
      filter: {
        type: 'none'
      }
    }
  },
  stroke: {
    curve: 'smooth',
    lineCap: 'round',
    width: 2.5
  },
  tooltip: {
    theme: 'dark',
    style: {
      fontFamily: 'inherit'
    }
  },
  xaxis: {
    axisBorder: { show: false },
    axisTicks: { show: false },
    crosshairs: { show: false },
    labels: {
      style: {
        colors: 'var(--ui-text-dimmed)',
        fontSize: '11px'
      }
    },
    tooltip: {
      enabled: false
    }
  },
  yaxis: {
    labels: {
      style: {
        colors: 'var(--ui-text-dimmed)',
        fontSize: '11px'
      }
    }
  }
}

if (import.meta.client) {
  const apexWindow = window as Window & {
    Apex?: ApexOptions
  }

  apexWindow.Apex = {
    ...baseOptions,
    chart: {
      ...baseOptions.chart,
      selection: {
        enabled: true,
        fill: {
          color: 'var(--ui-primary)',
          opacity: 0.12
        },
        stroke: {
          color: 'var(--ui-primary)',
          width: 1,
          opacity: 0.5
        }
      }
    }
  }
}

const mergedOptions = computed<ApexOptions>(() => {
  const options = props.options
  const baseYaxis = (Array.isArray(baseOptions.yaxis) ? baseOptions.yaxis[0] : baseOptions.yaxis) ?? {}
  const singleYaxis = Array.isArray(options.yaxis) ? undefined : options.yaxis

  function mergeYAxis(axis?: ApexYAxis) {
    return {
      ...baseYaxis,
      ...axis,
      labels: {
        ...baseYaxis.labels,
        ...axis?.labels,
        style: {
          ...baseYaxis.labels?.style,
          ...axis?.labels?.style
        }
      }
    }
  }

  return {
    ...baseOptions,
    ...options,
    chart: {
      ...baseOptions.chart,
      ...options.chart,
      type: props.type
    },
    dataLabels: {
      ...baseOptions.dataLabels,
      ...options.dataLabels
    },
    fill: {
      ...baseOptions.fill,
      ...options.fill
    },
    grid: {
      ...baseOptions.grid,
      ...options.grid,
      padding: {
        ...baseOptions.grid?.padding,
        ...options.grid?.padding
      }
    },
    legend: {
      ...baseOptions.legend,
      ...options.legend
    },
    markers: {
      ...baseOptions.markers,
      ...options.markers
    },
    states: {
      ...baseOptions.states,
      ...options.states,
      active: {
        ...baseOptions.states?.active,
        ...options.states?.active
      },
      hover: {
        ...baseOptions.states?.hover,
        ...options.states?.hover
      }
    },
    stroke: {
      ...baseOptions.stroke,
      ...options.stroke
    },
    tooltip: {
      ...baseOptions.tooltip,
      ...options.tooltip,
      style: {
        ...baseOptions.tooltip?.style,
        ...options.tooltip?.style
      }
    },
    xaxis: {
      ...baseOptions.xaxis,
      ...options.xaxis,
      axisBorder: {
        ...baseOptions.xaxis?.axisBorder,
        ...options.xaxis?.axisBorder
      },
      axisTicks: {
        ...baseOptions.xaxis?.axisTicks,
        ...options.xaxis?.axisTicks
      },
      crosshairs: {
        ...baseOptions.xaxis?.crosshairs,
        ...options.xaxis?.crosshairs
      },
      labels: {
        ...baseOptions.xaxis?.labels,
        ...options.xaxis?.labels,
        style: {
          ...baseOptions.xaxis?.labels?.style,
          ...options.xaxis?.labels?.style
        }
      },
      tooltip: {
        ...baseOptions.xaxis?.tooltip,
        ...options.xaxis?.tooltip
      }
    },
    yaxis: Array.isArray(options.yaxis)
      ? options.yaxis.map(axis => mergeYAxis(axis))
      : mergeYAxis(singleYaxis)
  }
})
</script>

<template>
  <!-- @vue-ignore -->
  <VueApexCharts
    :height="height"
    :options="mergedOptions"
    :series="series"
    :type="type"
    :width="width"
  />
</template>
