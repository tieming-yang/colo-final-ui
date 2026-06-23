import { ref } from 'vue'

const labelDownloaded = ref(false)

export function useOnboarding() {
  function downloadLabel() {
    // Simulate label download
    const link = document.createElement('a')
    link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent('ColoAgents Shipping Label — FedEx Ground\nTracking: 1Z999AA10123456784\nDestination: ColoAgents DC1, Austin TX 78701')
    link.download = 'coloagents-shipping-label.txt'
    link.click()
    labelDownloaded.value = true
  }

  return {
    labelDownloaded,
    downloadLabel
  }
}
