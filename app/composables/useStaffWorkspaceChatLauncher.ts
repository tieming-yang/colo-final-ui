export type StaffWorkspacePersonaId = 'ops' | 'billing' | 'security' | 'platform'
export type StaffWorkspaceOutputModeId = 'internal' | 'customer'

export type StaffWorkspaceChatLaunch = {
  nonce: number
  prompt: string
  personaId: StaffWorkspacePersonaId
  outputModeId: StaffWorkspaceOutputModeId
}

export function useStaffWorkspaceChatLauncher() {
  const chatLaunchRequest = useState<StaffWorkspaceChatLaunch>('staff-workspace-chat-launch', () => ({
    nonce: 0,
    prompt: '',
    personaId: 'ops',
    outputModeId: 'internal'
  }))

  function launchChatRequest(input: Omit<StaffWorkspaceChatLaunch, 'nonce'>) {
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
