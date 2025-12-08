//
//  HybridNitroSecureStorage.swift
//  Pods
//
//  Created by  on 12/5/2025.
//

import Foundation
import Security

enum KeychainErrors: Error {
    case invalidValue
    case unexpectedStatus(OSStatus)
    case itemNotFound
}

class HybridNitroSecureStorage: HybridNitroSecureStorageSpec {
    let serviceName: String =
        Bundle.main.bundleIdentifier ?? "com.nitro.hybridsecurestorage"

    func setItem(key: String, value: String) throws {
        guard let data = value.data(using: .utf8) else {
            throw KeychainErrors.invalidValue
        }

        let attrs: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: serviceName,
            kSecAttrAccount as String: key,
            kSecValueData as String: data,
        ]

        let status = SecItemAdd(
            attrs as CFDictionary,
            nil
        )

        if status == errSecDuplicateItem {
            let attrToUpdate: [String: Any] = [
                kSecValueData as String: data
            ]

            let queryToUpdate: [String: Any] = [
                kSecClass as String: kSecClassGenericPassword,
                kSecAttrService as String: serviceName,
                kSecAttrAccount as String: key,
            ]

            let updateStatus = SecItemUpdate(
                queryToUpdate as CFDictionary,
                attrToUpdate as CFDictionary
            )

            if updateStatus != errSecSuccess {
                throw KeychainErrors.unexpectedStatus(updateStatus)
            }
        } else if status != errSecSuccess {
            throw KeychainErrors.unexpectedStatus(status)
        }
    }

    func getItem(key: String) throws -> String {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: serviceName,
            kSecAttrAccount as String: key,
            kSecReturnData as String: true,
            kSecMatchLimit as String: kSecMatchLimitOne,
            kSecMatchLimitOne as String: true
        ]

        var item: CFTypeRef?

        let status = SecItemCopyMatching(
            query as CFDictionary,
            &item
        )

        if status == errSecItemNotFound {
            throw KeychainErrors.itemNotFound
        } else if status == errSecSuccess {
            guard let data = item as? Data,
                let result = String(data: data, encoding: .utf8)
            else {
                throw KeychainErrors.invalidValue
            }

            return result
        } else {
            throw KeychainErrors.unexpectedStatus(status)
        }
    }

    func removeItem(key: String) throws {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: serviceName,
            kSecAttrAccount as String: key,
        ]
        
        let status = SecItemDelete(query as CFDictionary)
        
        if status != errSecSuccess && status != errSecItemNotFound {
            throw KeychainErrors.unexpectedStatus(status)
        }
    }

    func clear() throws {
        let query: [String: Any] = [
            kSecClass as String: kSecClassGenericPassword,
            kSecAttrService as String: serviceName
        ]
        
        let status = SecItemDelete(query as CFDictionary)
        
        if status != errSecSuccess && status != errSecItemNotFound {
            throw KeychainErrors.unexpectedStatus(status)
        }
    }
}
