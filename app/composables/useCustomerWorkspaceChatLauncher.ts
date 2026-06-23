export type CustomerWorkspacePersonaId = 'ops' | 'billing' | 'network' | 'install'
export type CustomerWorkspaceSupportModeId = 'ai' | 'human'

export type CustomerWorkspaceChatLaunch = {
  nonce: number
  prompt: string
  personaId: CustomerWorkspacePersonaId
  supportModeId: CustomerWorkspaceSupportModeId
}

export function useCustomerWorkspaceChatLauncher() {
  const chatLaunchRequest = useState<CustomerWorkspaceChatLaunch>('customer-workspace-chat-launch', () => ({
    nonce: 0,
    prompt: '',
    personaId: 'ops',
    supportModeId: 'ai'
  }))

  function launchChatRequest(input: Omit<CustomerWorkspaceChatLaunch, 'nonce'>) {
    chatLaunchRequest.value = {
      ...input,
      nonce: Date.now()
    }
  }

  return {
    chatLaunchRequest,
    launchChatRequest
  }
}
