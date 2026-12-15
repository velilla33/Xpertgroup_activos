export interface AuditRecord {
    action: string;
    method: string;
    occurredAt: string;
}

const registeredModels = new Map<Function, string>();
const auditRecords = new WeakMap<object, AuditRecord[]>();

export const RegisterModel: ClassDecorator = (target) => {
    registeredModels.set(target, target.name);
};

function createMethodDecorator(
    describeAction: (method: string | symbol) => string
): MethodDecorator {
    return (_target, propertyKey, descriptor) => {
        const originalMethod = descriptor.value;

        if (typeof originalMethod !== "function") {
            return;
        }

        descriptor.value = (function (this: object, ...args: unknown[]): unknown {
            try {
                return Reflect.apply(originalMethod, this, args);
            } finally {
                const records = auditRecords.get(this) ?? [];
                records.push({
                    action: describeAction(propertyKey),
                    method: String(propertyKey),
                    occurredAt: new Date().toISOString()
                });
                auditRecords.set(this, records);
            }
        }) as typeof originalMethod;
    };
}

export const TrackMethod: MethodDecorator = createMethodDecorator(
    (method) => `Invocacion del metodo ${String(method)}`
);

export function AuditAction(description: string): MethodDecorator {
    return createMethodDecorator(() => description);
}

export function getRegisteredModels(): string[] {
    return [...registeredModels.values()];
}

export function getAuditRecords(instance: object): AuditRecord[] {
    return [...(auditRecords.get(instance) ?? [])];
}
