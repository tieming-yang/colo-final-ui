// frontend-vue/app/composables/useOrderVera.ts
import { provide } from 'vue'
import type { Ref } from 'vue'
import { useOrderChatMachine } from './useOrderChatMachine'
import { OrderPhaseKey } from '~/types/personas'

/**
 * Order-specific Vera initializer. Mount this in /order/index.vue's setup so
 * the page provides the current order phase via OrderPhaseKey. useVera
 * (called inside <PersonasVeraOverlay>) will then prepend the phase context
 * to every send — including user-typed sends from the overlay composer.
 *
 * Returns the order chat machine refs the page already uses; this composable
 * is purely a side-effect provider, not a new state source.
 */
export function useOrderVera() {
  const machine = useOrderChatMachine()
  provide(OrderPhaseKey, machine.currentPhase as Ref<string | undefined>)
  return machine
}
