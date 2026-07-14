import { hrmsApi } from '@/api/hrmsClient'
import type { LoginDto, AuthTokensDto } from '@/api/hrmsApi'

export const authApi = {
  login: async (credentials: LoginDto): Promise<AuthTokensDto> => {
    const response = await hrmsApi.auth.authControllerLogin(credentials)
    return response.data
  },

  refresh: async (refreshToken: string): Promise<AuthTokensDto> => {
    const response = await hrmsApi.auth.authControllerRefresh({ refreshToken })
    return response.data
  },

  logout: async (): Promise<void> => {
    await hrmsApi.auth.authControllerLogout()
  },
}
