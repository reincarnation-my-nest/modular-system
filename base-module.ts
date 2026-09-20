import { StorageHelper } from "../storage-system/storage-helper";
import { ModuleManager } from "./module-manager";
import { TaskManager } from "./tasks/task-manager";

export abstract class BaseModule {

    private manager: ModuleManager;

    public constructor(manager: ModuleManager) {
        this.manager = manager;
    }

    public abstract getName(): string;
    public abstract getDescription(): string;
    public abstract getVersion(): string;

    public abstract onEnable(): void;
    public onDisable(): void { }

    /**
     * @link ModuleManager.getTaskManager
     *
     * @returns TaskManager
     */
    public getTaskManager(): TaskManager {
        return this.manager.getTaskManager();
    }

    /**
     * @link ModuleManager.getStorageHelper
     *
     * @returns StorageHelper
     */
    public getStorageHelper(): StorageHelper {
        return this.manager.getStorageHelper();
    }

    public readonly getManager = (): ModuleManager => {
        return this.manager;
    };

}
