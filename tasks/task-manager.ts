import { TaskType } from "./task-type.enum";
import { Task } from "./task";
import { TaskInternalCycle } from "./task-internal-cycle";

export class TaskManager {

    private knownTasks: Map<number, Task> = new Map();

    public constructor() {
        this.init();
    }

    private init(): void {
        TaskInternalCycle.manager = this;
        TaskInternalCycle.run();
    }

    public registerTask(task: Task): void {
        task.setTaskId(this.knownTasks.size + 1);
        task.nextExecutionTick = TaskInternalCycle.currentTick + task.getTimeout();
        this.knownTasks.set(task.getTaskId(), task);
    }

    public unregisterTask(taskId: number): void {
        this.knownTasks.delete(taskId);
    }

    public getKnownTasks(): Map<number, Task> {
        return this.knownTasks;
    }

}
