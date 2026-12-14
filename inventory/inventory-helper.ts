import {
    Container,
    EntityComponentTypes,
    EntityEquippableComponent,
    EntityInventoryComponent,
    EquipmentSlot,
    ItemStack,
    Player
} from "@minecraft/server";

export interface InventorySlotEntry {
    slot: number;
    item: ItemStack;
}

export class InventoryHelper {
    public static getContainer(player: Player): Container {
        const inv = player.getComponent(EntityComponentTypes.Inventory) as EntityInventoryComponent | undefined;
        if (!inv || !inv.container) {
            throw new Error(`[InventoryHelper] Inventory container not found for player ${player.name}`);
        }
        return inv.container;
    }

    public static getItems(player: Player): InventorySlotEntry[] {
        const container = this.getContainer(player);
        const entries: InventorySlotEntry[] = [];

        for (let slot = 0; slot < container.size; slot++) {
            const item = container.getItem(slot);
            if (item) {
                entries.push({ slot, item });
            }
        }

        return entries;
    }

    public static count(player: Player, typeId: string): number {
        const container = this.getContainer(player);
        let total = 0;

        for (let slot = 0; slot < container.size; slot++) {
            const item = container.getItem(slot);
            if (item && item.typeId === typeId) {
                total += item.amount;
            }
        }

        return total;
    }

    public static has(player: Player, typeId: string, amount: number = 1): boolean {
        return this.count(player, typeId) >= amount;
    }

    public static remove(player: Player, typeId: string, amount: number): boolean {
        if (amount <= 0) return true;
        if (!this.has(player, typeId, amount)) return false;

        const container = this.getContainer(player);
        let remaining = amount;

        for (let slot = 0; slot < container.size; slot++) {
            if (remaining <= 0) break;

            const item = container.getItem(slot);
            if (!item || item.typeId !== typeId) continue;

            if (item.amount <= remaining) {
                remaining -= item.amount;
                container.setItem(slot, undefined);
            } else {
                item.amount -= remaining;
                container.setItem(slot, item);
                remaining = 0;
            }
        }

        return true;
    }

    public static removeAll(player: Player, typeId: string): number {
        const container = this.getContainer(player);
        let removed = 0;

        for (let slot = 0; slot < container.size; slot++) {
            const item = container.getItem(slot);
            if (!item || item.typeId !== typeId) continue;

            removed += item.amount;
            container.setItem(slot, undefined);
        }

        return removed;
    }

    public static give(player: Player, itemOrTypeId: ItemStack | string, amount: number = 1, dropIfFull: boolean = true): boolean {
        const container = this.getContainer(player);
        const item = typeof itemOrTypeId === "string"
            ? new ItemStack(itemOrTypeId, amount)
            : itemOrTypeId;

        const leftover = container.addItem(item);
        if (!leftover) return true;

        if (dropIfFull) {
            player.dimension.spawnItem(leftover, player.location);
            return true;
        }

        return false;
    }

    public static getMainHand(player: Player): ItemStack | undefined {
        const equippable = player.getComponent(EntityComponentTypes.Equippable) as EntityEquippableComponent | undefined;
        return equippable?.getEquipment(EquipmentSlot.Mainhand);
    }

    public static getOffHand(player: Player): ItemStack | undefined {
        const equippable = player.getComponent(EntityComponentTypes.Equippable) as EntityEquippableComponent | undefined;
        return equippable?.getEquipment(EquipmentSlot.Offhand);
    }

    public static setMainHand(player: Player, item: ItemStack | undefined): void {
        const equippable = player.getComponent(EntityComponentTypes.Equippable) as EntityEquippableComponent | undefined;
        equippable?.setEquipment(EquipmentSlot.Mainhand, item);
    }

    public static setOffHand(player: Player, item: ItemStack | undefined): void {
        const equippable = player.getComponent(EntityComponentTypes.Equippable) as EntityEquippableComponent | undefined;
        equippable?.setEquipment(EquipmentSlot.Offhand, item);
    }

    public static getFreeSlots(player: Player): number {
        const container = this.getContainer(player);
        return container.emptySlotsCount;
    }

    public static clear(player: Player): void {
        const container = this.getContainer(player);
        container.clearAll();
    }
}
