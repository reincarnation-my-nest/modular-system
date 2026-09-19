import {
    CustomCommandOrigin,
    CustomCommandResult,
    CustomCommandParamType,
    CommandPermissionLevel
} from "@minecraft/server";

export const ParamType = CustomCommandParamType;
export const PermissionLevel = CommandPermissionLevel;

export interface ICommandParameter {
    name: string;
    type: CustomCommandParamType;
}

export abstract class BaseCommand {
    private mandatoryParameters: ICommandParameter[] = [];
    private optionalParameters: ICommandParameter[] = [];

    public abstract getName(): string;
    public abstract getDescription(): string;

    public getPermissionLevel(): CommandPermissionLevel {
        return CommandPermissionLevel.Any;
    }

    protected addMandatory(name: string, type: CustomCommandParamType): this {
        this.mandatoryParameters.push({ name, type });
        return this;
    }

    protected addOptional(name: string, type: CustomCommandParamType): this {
        this.optionalParameters.push({ name, type });
        return this;
    }

    public getMandatoryParameters(): ICommandParameter[] {
        return this.mandatoryParameters;
    }

    public getOptionalParameters(): ICommandParameter[] {
        return this.optionalParameters;
    }

    public abstract execute(origin: CustomCommandOrigin, args: any[]): CustomCommandResult;
}
