import assert from 'node:assert/strict';
import {
    describe,
    it
} from 'node:test';

import {
    deepFreeze
} from '@adalov/common';

describe('[@adalov/common] deepFreeze', () => {
    it('returns primitive values unchanged', () => {
        const symbol = Symbol('test');
        const values = [null, undefined, true, 42, 'text', 42n, symbol];

        for (const value of values) {
            assert.strictEqual(deepFreeze(value), value);
        }
    });

    it('deeply freezes objects and arrays in place', () => {
        const nested = { enabled: true };
        const entries = [nested];
        const source = { entries, metadata: { count: 1 } };

        const result = deepFreeze(source);

        assert.strictEqual(result, source);
        assert.strictEqual(result.entries, entries);
        assert.strictEqual(result.entries[0], nested);
        assert.ok(Object.isFrozen(source));
        assert.ok(Object.isFrozen(entries));
        assert.ok(Object.isFrozen(nested));
        assert.ok(Object.isFrozen(source.metadata));
        assert.throws(() => { nested.enabled = false; }, TypeError);
        assert.throws(() => { entries.push({ enabled: false }); }, TypeError);
    });

    it('freezes values of symbol and non-enumerable properties', () => {
        const symbol = Symbol('metadata');
        const hidden = { value: 1 };
        const symbolic = { value: 2 };
        const source = Object.defineProperty({ [symbol]: symbolic }, 'hidden', {
            configurable: true,
            enumerable: false,
            value: hidden
        });

        deepFreeze(source);

        assert.ok(Object.isFrozen(source));
        assert.ok(Object.isFrozen(hidden));
        assert.ok(Object.isFrozen(symbolic));
    });

    it('handles cyclic references and repeated objects', () => {
        const shared = { name: 'shared' };
        const source: {
            self?: unknown;
            first: typeof shared;
            second: typeof shared;
        } = { first: shared, second: shared };
        source.self = source;

        const result = deepFreeze(source);

        assert.strictEqual(result.self, source);
        assert.strictEqual(result.first, result.second);
        assert.ok(Object.isFrozen(source));
        assert.ok(Object.isFrozen(shared));
    });

    it('does not invoke getters while walking the object graph', () => {
        let getterCalls = 0;
        const nested = { value: 1 };
        const source = Object.defineProperty({ nested }, 'computed', {
            configurable: true,
            enumerable: true,
            get: (): number => {
                getterCalls++;
                return 1;
            }
        });

        deepFreeze(source);

        assert.equal(getterCalls, 0);
        assert.ok(Object.isFrozen(nested));
        assert.ok(Object.isFrozen(source));
    });

    it('does not freeze handler classes stored as values', () => {
        class Handler {
            public value = 0;
        }

        const definition = { handler: Handler, schema: { name: 'help' } };

        deepFreeze(definition);

        assert.ok(Object.isFrozen(definition));
        assert.ok(Object.isFrozen(definition.schema));
        assert.equal(Object.isFrozen(Handler), false);
        assert.equal(new Handler().value, 0);
    });
});
