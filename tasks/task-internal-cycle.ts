import { TaskManager } from "./task-manager";
import * as mc from "@minecraft/server";
import { TaskType } from "./task-type.enum";
import { Task } from "./task";

export class TaskInternalCycle {

    public static manager: TaskManager;
    /** @internal */
    public static currentTick: number = 0;

    public static run(): void {
        mc.system.runInterval(() => {
            let tick = ++TaskInternalCycle.currentTick;
            let manager = TaskInternalCycle.manager;

            if (!manager) return;

            let readyTasks = Array.from(manager.getKnownTasks().values())
                .filter(task => tick >= task.nextExecutionTick);
            for (let task of readyTasks) {
                try {
                    task.execute();

                    task.getType() === TaskType.Delayed
                        ? task.shutdown()
                        : task.nextExecutionTick = tick + task.getTimeout();

                } catch (error) {
                    console.error("[TaskManager] Error in task #" + task.getTaskId() + ":", error);
                }
            }
        }, 1);
    }

}
