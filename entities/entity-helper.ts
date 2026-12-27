import {
    Dimension,
    EffectType,
    EffectTypes,
    Entity,
    EntityComponentTypes,
    EntityHealthComponent,
    Player,
    PlayerSoundOptions,
    EntityPlayerHungerComponent,
    EntityPlayerSaturationComponent,
    Vector3,
    world
} from "@minecraft/server";

export class EntityHelper {
    public static getHealth(entity: Entity): number {
        let health = entity.getComponent(EntityComponentTypes.Health) as EntityHealthComponent | undefined;
        return health?.currentValue ?? 0;
    }

    public static getMaxHealth(entity: Entity): number {
        let health = entity.getComponent(EntityComponentTypes.Health) as EntityHealthComponent | undefined;
        return health?.effectiveMax ?? 0;
    }

    public static setHealth(entity: Entity, value: number): void {
        let health = entity.getComponent(EntityComponentTypes.Health) as EntityHealthComponent | undefined;
        if (!health) return;
        health.setCurrentValue(Math.min(Math.max(0, value), health.effectiveMax));
    }

    public static heal(entity: Entity, amount?: number): void {
        let health = entity.getComponent(EntityComponentTypes.Health) as EntityHealthComponent | undefined;
        if (!health) return;

        if (amount === undefined) {
            health.resetToMaxValue();
        } else {
            this.setHealth(entity, health.currentValue + amount);
        }
    }

    public static feed(player: Player, hunger: number = 20, saturation: number = 20): void {
        const hungerComp = player.getComponent(EntityComponentTypes.Hunger) as EntityPlayerHungerComponent | undefined;
        const satComp = player.getComponent(EntityComponentTypes.Saturation) as EntityPlayerSaturationComponent | undefined;

        hungerComp?.setCurrentValue(Math.min(Math.max(0, hunger), hungerComp.effectiveMax));
        satComp?.setCurrentValue(Math.min(Math.max(0, saturation), satComp.effectiveMax));
    }

    public static addEffect(
        entity: Entity,
        effectId: string | EffectType,
        durationSeconds: number,
        amplifier: number = 0,
        showParticles: boolean = false
    ): void {
        let type = typeof effectId === "string" ? EffectTypes.get(effectId) : effectId;
        if (!type) {
            throw new Error(`[EntityHelper] Unknown effect '${effectId}'.`);
        }

        let ticks = Math.max(1, Math.round(durationSeconds * 20));
        entity.addEffect(type, ticks, { amplifier, showParticles });
    }

    public static clearEffects(entity: Entity): void {
        for (let effect of entity.getEffects()) {
            entity.removeEffect(effect.typeId);
        }
    }

    public static playSound(player: Player, soundId: string, options?: PlayerSoundOptions): void {
        if (!player.isValid) return;
        player.playSound(soundId, options);
    }

    public static teleport(
        entity: Entity,
        location: Vector3,
        dimension?: Dimension | string,
        rotation?: { x: number; y: number }
    ): void {
        if (!entity.isValid) return;

        let targetDimension = typeof dimension === "string"
            ? world.getDimension(dimension)
            : dimension ?? entity.dimension;

        entity.teleport(location, {
            dimension: targetDimension,
            rotation
        });
    }

    public static dash(entity: Entity, horizontalPower: number, verticalPower: number = 0.2): void {
        if (!entity.isValid) return;
        let dir = entity.getViewDirection();
        entity.applyKnockback({ x: dir.x, z: dir.z }, horizontalPower);
        if (verticalPower !== 0) {
            entity.applyImpulse({ x: 0, y: verticalPower, z: 0 });
        }
    }

    public static isPlayer(entity: Entity | undefined): entity is Player {
        return Boolean(entity && entity.isValid && entity.typeId === "minecraft:player");
    }
}
