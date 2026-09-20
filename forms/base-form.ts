import * as mc from "@minecraft/server";

export abstract class BaseForm {
    public abstract getId(): string;

    public abstract send(player: mc.Player, ...args: any[]): void;
}
