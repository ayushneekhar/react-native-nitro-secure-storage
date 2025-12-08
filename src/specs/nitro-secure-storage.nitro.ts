import { type HybridObject } from 'react-native-nitro-modules'

export interface NitroSecureStorage extends HybridObject<{
  ios: 'swift'
  android: 'kotlin'
}> {
  setItem(key: string, value: string): void
  getItem(key: string): string
  removeItem(key: string): void
  clear(): void
}
