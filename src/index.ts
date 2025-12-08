import { NitroModules } from 'react-native-nitro-modules'
import type { NitroSecureStorage as NitroSecureStorageSpec } from './specs/nitro-secure-storage.nitro'

export const NitroSecureStorage =
  NitroModules.createHybridObject<NitroSecureStorageSpec>('NitroSecureStorage')
