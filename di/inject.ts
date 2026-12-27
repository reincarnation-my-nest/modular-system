export type Constructor<T = any> = new (...args: any[]) => T;

export interface InjectMetadata {
    propertyKey: string;
    token: Constructor;
    optional: boolean;
}

const injectMetadataMap = new WeakMap<Function, InjectMetadata[]>();

export function Inject(token: Constructor, optional: boolean = false) {
    return function (target: any, propertyKey: string): void {
        const targetClass = target.constructor;
        const existing = injectMetadataMap.get(targetClass) ?? [];
        existing.push({ propertyKey, token, optional });
        injectMetadataMap.set(targetClass, existing);
    };
}

export function getInjectMetadata(targetClass: Function): InjectMetadata[] {
    const result: InjectMetadata[] = [];
    let current: any = targetClass;

    while (current && current !== Object) {
        const own = injectMetadataMap.get(current);
        if (own) {
            result.push(...own);
        }
        current = Object.getPrototypeOf(current);
    }

    return result;
}
