import * as mc from "@minecraft/server";
import { BaseCommand } from "./base-command";
import { CommandError } from "./errors/command-error";

export abstract class PlayerCommand extends BaseCommand {

    public execute(origin: mc.CustomCommandOrigin, args: any[]): void | boolean {
        let entity = origin.sourceEntity;

        if (!entity || entity.typeId !== "minecraft:player") {
            throw new CommandError("§cЭта команда доступна только игрокам.");
        }

        let player = entity as mc.Player;

        return this.executePlayer(player, args);
    }

    public abstract executePlayer(player: mc.Player, args: any[]): void | boolean;
}
