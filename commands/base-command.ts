import { CustomCommandOrigin, CustomCommandParamType, CommandPermissionLevel } from "@minecraft/server";

export const ParamType = CustomCommandParamType;
export const PermissionLevel = CommandPermissionLevel;

export interface ICommandParameter {
    name: string;
    type: CustomCommandParamType | string;
    enum?: string[];
}

export abstract class BaseCommand {
    private mandatoryParameters: ICommandParameter[] = [];
    private optionalParameters: ICommandParameter[] = [];

    public abstract getName(): string;
    public abstract getDescription(): string;
    public getPermissionLevel(): CommandPermissionLevel { return CommandPermissionLevel.Any; }

    protected addMandatory(name: string, type: CustomCommandParamType, enumValues?: string[]): this {
        this.mandatoryParameters.push({ name, type, enum: enumValues });
        return this;
    }

    protected addOptional(name: string, type: CustomCommandParamType, enumValues?: string[]): this {
        this.optionalParameters.push({ name, type, enum: enumValues });
        return this;
    }

    protected addMandatoryEnum(name: string, enumValues: string[]): this {
        this.mandatoryParameters.push({ name, type: CustomCommandParamType.String, enum: enumValues });
        return this;
    }

    protected addOptionalEnum(name: string, enumValues: string[]): this {
        this.optionalParameters.push({ name, type: CustomCommandParamType.String, enum: enumValues });
        return this;
    }

    public getAliases(): string[] {
        return [];
    }

    public getMandatoryParameters(): ICommandParameter[] { return this.mandatoryParameters; }
    public getOptionalParameters(): ICommandParameter[] { return this.optionalParameters; }

    public abstract execute(origin: CustomCommandOrigin, args: any[]): void | boolean;
}
