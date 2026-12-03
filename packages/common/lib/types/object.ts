export type DeepReadonly<T> =
    T extends (...args: never[]) => unknown ? T :
    T extends abstract new (...args: never[]) => unknown ? T :
    T extends object ? {
        readonly [K in keyof T]: DeepReadonly<T[K]>;
    } : T;
