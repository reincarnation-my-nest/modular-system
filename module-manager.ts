import { BaseModule } from "./base-module";
import { TaskManager } from "./tasks/task-manager";
import { EventManager } from "./events/event-manager";
import { CommandManager } from "./commands/command-manager";

export class ModuleManager {
    private knownModules: Map<string, BaseModule> = new Map();
    private taskManager: TaskManager | undefined;
    private eventManager: EventManager | undefined;
    private commandManager: CommandManager = new CommandManager();

    public registerModule(module: BaseModule): void {
        if (this.knownModules.has(module.getName()))
            throw new Error("[ModuleManager] Module " + module.getName() + " already registered!");

        this.knownModules.set(module.getName(), module);

        module.onEnable();
    }

    public unregisterModule(module: BaseModule): void {
        if (!(this.knownModules.has(module.getName())))
            throw new Error("[ModuleManager] Module " + module.getName() + " not registered!");

        module.onDisable();
        this.knownModules.delete(module.getName());
    }

    public getModule(moduleName: string): BaseModule | undefined {
        return this.knownModules.get(moduleName);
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
}
