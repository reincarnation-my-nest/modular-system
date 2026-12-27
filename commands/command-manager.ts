import { system, CustomCommandOrigin, CustomCommandResult, Player } from "@minecraft/server";
import { BaseCommand, ICommandParameter, ParamType } from "./base-command";
import { CommandError } from "./errors/command-error";

export class CommandManager {
    private pendingCommands: BaseCommand[] = [];
    private isStarted = false;
    private injector?: (target: any) => void;

    public setInjector(fn: (target: any) => void) { this.injector = fn; }

    constructor() {
        system.beforeEvents.startup.subscribe((event) => {
            this.isStarted = true;

            for (let command of this.pendingCommands) {

                const registerSingleName = (commandName: string) => {

                    let processParams = (params: ICommandParameter[]) => {
                        return params.map(param => {
                            if (param.enum && param.enum.length > 0) {
                                let parts = commandName.split(':');
                                let namespace = parts.length > 1 ? parts[0] : "verzium";
                                let cleanCommandName = parts.length > 1 ? parts.slice(1).join('_') : commandName;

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
                            name: commandName,
                            description: command.getDescription(),
                            permissionLevel: command.getPermissionLevel(),
                            mandatoryParameters: mappedMandatory as any,
                            optionalParameters: mappedOptional as any
                        },
                        (origin: CustomCommandOrigin, ...args: any[]): CustomCommandResult => {
                            system.run(() => {
                                try {
                                    command.execute(origin, args);
                                } catch (deferredError) {
                                    const entity = origin.sourceEntity;
                                    const isPlayer = entity instanceof Player;

                                    if (deferredError instanceof CommandError) {
                                        if (isPlayer) {
                                            entity.sendMessage(deferredError.message);
                                        } else {
                                            console.warn(`[CommandManager] Command ${commandName} rejected: ${deferredError.message}`);
                                        }
                                    } else {
                                        console.error(`[CommandManager] Runtime error in command ${commandName}:`, deferredError);
                                        if (isPlayer) {
                                            entity.sendMessage("§cВнутренняя ошибка выполнения команды.");
                                        }
                                    }
                                }
                            });

                            return { status: 0 };
                        }
                    );
                };

                registerSingleName(command.getName());

                for (const alias of command.getAliases()) {
                    registerSingleName(alias);
                }
            }

            this.pendingCommands = [];
        });
    }

    public registerCommand(command: BaseCommand): void {
        if (this.isStarted) {
            throw new Error("[CommandManager] Error: unable to register '" + command.getName() + "' after server start");
        }

        this.injector?.(command);
        this.pendingCommands.push(command);
    }
}
