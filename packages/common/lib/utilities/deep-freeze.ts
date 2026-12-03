import type { DeepReadonly } from '../types/object.ts';

export const deepFreeze = <T>(value: T): DeepReadonly<T> => {
    const visited = new WeakSet<object>();

    const freeze = (target: unknown): void => {
        if (target === null || typeof target !== 'object' || visited.has(target)) return;

        visited.add(target);

        for (const key of Reflect.ownKeys(target)) {
            const descriptor = Object.getOwnPropertyDescriptor(target, key);

            if (descriptor && 'value' in descriptor) {
                freeze(descriptor.value);
            }
        }

        Object.freeze(target);
    };

    freeze(value);

    return value as DeepReadonly<T>;
};
