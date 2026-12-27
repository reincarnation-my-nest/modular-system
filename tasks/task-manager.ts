import { Task } from "./task";
import { TaskInternalCycle } from "./task-internal-cycle";

export class TaskManager {
    private knownTasks: Map<number, Task> = new Map();
    private nextTaskId: number = 1;
    private static isCycleRunning: boolean = false;

    public constructor() {
        this.init();
    }

    private init(): void {
        TaskInternalCycle.manager = this;
        if (!TaskManager.isCycleRunning) {
            TaskInternalCycle.run();
            TaskManager.isCycleRunning = true;
        }
    }

    public registerTask(task: Task): number {
        const id = this.nextTaskId++;
        task.setTaskId(id);
        task.nextExecutionTick = TaskInternalCycle.currentTick + task.getTimeout();
        this.knownTasks.set(id, task);
        return id;
    }

    public unregisterTask(taskId: number): void {
        this.knownTasks.delete(taskId);
    }

    public getKnownTasks(): Map<number, Task> {
        return this.knownTasks;
    }
}
