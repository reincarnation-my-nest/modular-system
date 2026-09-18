import { TaskManager } from "./task-manager";
import { TaskType } from "./task-type.enum";

export abstract class Task {

    private taskId: number = 0;
    private taskManager: TaskManager;
    private currentTick: number = 0;
    /** @internal */
    public nextExecutionTick: number = 0

    public abstract getType(): TaskType;
    /** ||interval (in ticks)*/
    public abstract getTimeout(): number;
    public abstract execute(): void;

    public constructor(taskManager: TaskManager) {
        this.taskManager = taskManager;
    }

    public getTaskId(): number {
        return this.taskId;
    }

    /**
     * @internal
     * Used to set the ID in TaskManager.
     * It is STRICTLY forbidden to change the ID yourself.
     */
    public setTaskId(id: number): void {
        this.taskId = id;
    }

    public getCurrentTick(): number {
        return this.currentTick;
    }

    /**
     * @internal
     * used to set the tick rate.
     * It is HIGHLY inadvisable to change this value yourself.
     */
    public setCurrentTick(currentTick: number): void {
        this.currentTick = currentTick;
    }

    public shutdown(): void {
        this.taskManager.unregisterTask(this.getTaskId());
    }

}
