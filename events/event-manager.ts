import * as mc from "@minecraft/server";
import * as WrappersBlob from "./generated-events";
import { EventTiming } from "./event-timing.enum";

export type EventName = keyof typeof mc.world.afterEvents | keyof typeof mc.world.beforeEvents;

interface HandlerMetadata {
    event: EventName;
    timing: EventTiming;
    methodName: string;
    targetClass: any;
}

let registeredHandlers: HandlerMetadata[] = [];

export function EventHandler(options: { timing: EventTiming; event: EventName }) {
    return function (target: any, propertyKey: string, descriptor?: PropertyDescriptor) {
        registeredHandlers.push({
            timing: options.timing,
            event: options.event,
            methodName: propertyKey,
            targetClass: target.constructor
        });
    };
}


export class EventManager {
    private injector?: (target: any) => void;

    public setInjector(fn: (target: any) => void) { this.injector = fn; }

    public registerEvents(listenerInstance: any): void {
        this.injector?.(listenerInstance);

        let targetClass = listenerInstance.constructor;
        let handlers = registeredHandlers.filter(h => h.targetClass === targetClass);

        for (let handler of handlers) {
            let eventGroup = handler.timing === EventTiming.AFTER ? mc.world.afterEvents : mc.world.beforeEvents;
            let nativeSignal = (eventGroup as any)[handler.event];

            if (!nativeSignal) continue;

            let camelEventName = handler.event.charAt(0).toUpperCase() + handler.event.slice(1);
            let timingName = handler.timing === EventTiming.AFTER ? "After" : "Before";
            let targetWrapperClassName = `Custom${camelEventName}${timingName}Event`;

            let WrapperClass = (WrappersBlob as any)[targetWrapperClassName];
            if (!WrapperClass) continue;

            let targetMethod = listenerInstance[handler.methodName].bind(listenerInstance);

            nativeSignal.subscribe((mojangEvent: any) => {
                try {
                    let wrappedEvent = new WrapperClass(mojangEvent);

                    targetMethod(wrappedEvent);
                } catch (err) {
                    console.warn(`[EventManager] Error executing ${targetClass.name}.${handler.methodName}:`, err);
                }
            });
        }
    }

}
