/*
 * Copyright 2026 Manifold Tech Ltd.
 * Author: MENG Guotao <mengguotao@manifoldtech.cn>
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

export const CESIUM_ION_TOKEN_STORAGE_KEY = 'mindcloud_cesium_ion_token';
function normalizedToken(value) {
    return typeof value === 'string' ? value.trim() : '';
}

export function storedCesiumIonToken(storage = undefined) {
    try {
        const target = storage ?? globalThis.localStorage;
        return normalizedToken(target?.getItem(CESIUM_ION_TOKEN_STORAGE_KEY));
    } catch (_) {
        return '';
    }
}

export function resolveCesiumIonToken(options = {}) {
    const explicit = normalizedToken(options.explicitToken);
    const stored = storedCesiumIonToken(options.storage);
    return explicit || stored;
}

export function clearCesiumIonToken(storage = globalThis.localStorage) {
    storage.removeItem(CESIUM_ION_TOKEN_STORAGE_KEY);
}

export function storeCesiumIonToken(value, storage = undefined) {
    const token = normalizedToken(value);
    if (!token) throw new Error('Enter a non-empty Cesium Ion token.');

    try {
        const target = storage ?? globalThis.localStorage;
        if (!target || typeof target.setItem !== 'function') {
            throw new Error('localStorage is unavailable');
        }
        target.setItem(CESIUM_ION_TOKEN_STORAGE_KEY, token);
    } catch (_) {
        throw new Error('The browser could not persist the Cesium Ion token. Use a normal, non-private browser profile.');
    }
    return token;
}
