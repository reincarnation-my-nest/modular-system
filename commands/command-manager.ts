import { system, CustomCommandOrigin, CustomCommandResult } from "@minecraft/server";
import { BaseCommand } from "./base-command";

export class CommandManager {
    private pendingCommands: BaseCommand[] = [];
    private isStarted = false;

    constructor() {
        system.beforeEvents.startup.subscribe((event) => {
            this.isStarted = true;

            for (let command of this.pendingCommands) {
                event.customCommandRegistry.registerCommand(
                    {
                        name: command.getName(),
                        description: command.getDescription(),
                        permissionLevel: command.getPermissionLevel(),
                        mandatoryParameters: command.getMandatoryParameters(),
                        optionalParameters: command.getOptionalParameters()
                    },
                    (origin: CustomCommandOrigin, ...args: any[]): CustomCommandResult => {
                        return command.execute(origin, args);
                    }
                );
            }

            this.pendingCommands = [];
        });
    }

    public registerCommand(command: BaseCommand): void {
        if (this.isStarted) {
            throw new Error("[CommandManager] Error: not allow registering '" + command.getName() + "' after event startup");
        }
        this.pendingCommands.push(command);
    }
}
