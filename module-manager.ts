import { BaseModule } from "./base-module";
import { TaskManager } from "./tasks/task-manager";

export class ModuleManager {

    private knownModules: Map<string, BaseModule> = new Map();
    private taskManager: TaskManager | undefined;

    public registerModule(module: BaseModule): void {
        if (this.knownModules.has(module.getName()))
            throw new Error("[ModuleManager] Module " + module.getName() + " already registered!");

        this.knownModules.set(module.getName(), module);
    }

    public unregisterModule(module: BaseModule): void {
        if (!(this.knownModules.has(module.getName())))
            throw new Error("[ModuleManager] Module " + module.getName() + " not registered!");

        this.knownModules.delete(module.getName());
    }

    public getModule(moduleName: string): BaseModule | undefined {
        return this.knownModules.get(moduleName);
    }

    public getTaskManager(): TaskManager {
        return this.taskManager ?? (this.taskManager = new TaskManager());
    }

}
