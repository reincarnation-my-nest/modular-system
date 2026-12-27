import { BaseModule } from "./base-module";
import { TaskManager } from "./tasks/task-manager";
import { EventManager } from "./events/event-manager";
import { CommandManager } from "./commands/command-manager";
import { StorageHelper } from "../storage-system/storage-helper";
import { FormManager } from "./forms/form-manager";
import { Constructor, getInjectMetadata } from "./di/inject";

export class ModuleManager {
    private knownModules: Map<string, BaseModule> = new Map();
    private modulesByClass: Map<Function, BaseModule> = new Map();
    private enabledModules: Set<string> = new Set();

    private taskManager: TaskManager | undefined;
    private eventManager: EventManager | undefined;
    private commandManager: CommandManager = new CommandManager();
    private storageHelper: StorageHelper = new StorageHelper();
    private formManager: FormManager = new FormManager();

    constructor() {
        this.commandManager.setInjector((target) => this.resolveDependencies(target));
        this.formManager.setInjector((target) => this.resolveDependencies(target));
        this.getEventManager().setInjector((target) => this.resolveDependencies(target));
    }

    public registerModule(module: BaseModule, immediateEnable: boolean = true): void {
        if (this.knownModules.has(module.getName())) {
            throw new Error("[ModuleManager] Module " + module.getName() + " already registered!");
        }

        this.knownModules.set(module.getName(), module);
        this.modulesByClass.set(module.constructor, module);

        if (immediateEnable) {
            this.resolveDependencies(module);
            module.onEnable();
            this.enabledModules.add(module.getName());
        }
    }

    public enableAll(): void {
        const visiting = new Set<string>();

        const visit = (module: BaseModule) => {
            const name = module.getName();
            if (this.enabledModules.has(name)) return;

            if (visiting.has(name)) {
                throw new Error(`[ModuleManager] Circular dependency detected involving module '${name}'!`);
            }

            visiting.add(name);

            const deps = getInjectMetadata(module.constructor);
            for (const dep of deps) {
                const targetModule = this.modulesByClass.get(dep.token);
                if (targetModule) {
                    visit(targetModule);
                }
            }

            visiting.delete(name);

            this.resolveDependencies(module);
            module.onEnable();
            this.enabledModules.add(name);
        };

        for (const module of this.knownModules.values()) {
            visit(module);
        }
    }

    public resolveDependencies<T extends object>(instance: T): T {
        const metadata = getInjectMetadata(instance.constructor);

        for (const { propertyKey, token, optional } of metadata) {
            const resolved = this.resolveToken(token);

            if (!resolved && !optional) {
                throw new Error(
                    `[DI] Cannot resolve dependency '${token.name}' for '${instance.constructor.name}.${propertyKey}'. Make sure the module is registered.`
                );
            }

            (instance as any)[propertyKey] = resolved;
        }

        return instance;
    }

    private resolveToken(token: Constructor): any {
        if (token === ModuleManager) return this;
        if (token === TaskManager) return this.getTaskManager();
        if (token === EventManager) return this.getEventManager();
        if (token === CommandManager) return this.getCommandManager();
        if (token === FormManager) return this.getFormManager();
        if (token === StorageHelper) return this.getStorageHelper();

        return this.modulesByClass.get(token);
    }

    public unregisterModule(module: BaseModule): void {
        if (!this.knownModules.has(module.getName())) {
            throw new Error("[ModuleManager] Module " + module.getName() + " not registered!");
        }

        module.onDisable();
        this.enabledModules.delete(module.getName());
        this.knownModules.delete(module.getName());
        this.modulesByClass.delete(module.constructor);
    }

    public getModule<T extends BaseModule>(moduleNameOrClass: string | Constructor<T>): T | undefined {
        if (typeof moduleNameOrClass === "string") {
            return this.knownModules.get(moduleNameOrClass) as T | undefined;
        }
        return this.modulesByClass.get(moduleNameOrClass) as T | undefined;
    }

    public getTaskManager(): TaskManager {
        return this.taskManager ?? (this.taskManager = new TaskManager());
    }

    public getCommandManager(): CommandManager {
        return this.commandManager;
    }

    public getEventManager(): EventManager {
        return this.eventManager ?? (this.eventManager = new EventManager());
    }

    public getStorageHelper(): StorageHelper {
        return this.storageHelper;
    }

    public getFormManager(): FormManager {
        return this.formManager;
    }
}
