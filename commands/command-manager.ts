import { system, CustomCommandOrigin, CustomCommandResult } from "@minecraft/server";
import { BaseCommand, ICommandParameter, ParamType } from "./base-command";
import { CommandError } from "./errors/command-error";

export class CommandManager {
    private pendingCommands: BaseCommand[] = [];
    private isStarted = false;

    constructor() {
        system.beforeEvents.startup.subscribe((event) => {
            this.isStarted = true;

            for (let command of this.pendingCommands) {

                let processParams = (params: ICommandParameter[]) => {
                    return params.map(param => {
                        if (param.enum && param.enum.length > 0) {
                            let rawCommandName = command.getName();

                            let parts = rawCommandName.split(':');
                            let namespace = parts.length > 1 ? parts[0] : "verzium";
                            let cleanCommandName = parts.length > 1 ? parts.slice(1).join('_') : rawCommandName;

                            let registryEnumName = `${namespace}:${cleanCommandName}_${param.name}`;

                            event.customCommandRegistry.registerEnum(registryEnumName, param.enum);

                            return {
                                name: param.name,
                                type: ParamType.Enum,
                                enumName: registryEnumName
                            };
                        }

                        return {
                            name: param.name,
                            type: param.type
                        };
                    });
                };

                let mappedMandatory = processParams(command.getMandatoryParameters());
                let mappedOptional = processParams(command.getOptionalParameters());

                event.customCommandRegistry.registerCommand(
                    {
                        name: command.getName(),
                        description: command.getDescription(),
                        permissionLevel: command.getPermissionLevel(),
                        mandatoryParameters: mappedMandatory as any,
                        optionalParameters: mappedOptional as any
                    },
                    (origin: CustomCommandOrigin, ...args: any[]): CustomCommandResult => {
                        try {
                            let result = command.execute(origin, args);
                            return { status: result === false ? 0 : 1 };
                        } catch (error) {
                            if (error instanceof CommandError) {
                                return { status: 0, message: error.message };
                            } else {
                                console.warn(`[CommandManager] Error in command ${command.getName()}:`, error);
                                return { status: 0, message: "§cInternal error" };
                            }
                        }
                    }
                );
            }

            this.pendingCommands = [];
        });
    }

    public registerCommand(command: BaseCommand): void {
        if (this.isStarted) {
            throw new Error("[CommandManager] Error: unable to register '" + command.getName() + "' after server start");
        }
        this.pendingCommands.push(command);
    }
}
