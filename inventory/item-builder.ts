import {
    EnchantmentType,
    EnchantmentTypes,
    ItemComponentTypes,
    ItemDurabilityComponent,
    ItemEnchantableComponent,
    ItemLockMode,
    ItemStack
} from "@minecraft/server";

export class ItemBuilder {
    private readonly item: ItemStack;

    public constructor(typeIdOrItem: string | ItemStack, amount: number = 1) {
        if (typeof typeIdOrItem === "string") {
            this.item = new ItemStack(typeIdOrItem, amount);
        } else {
            this.item = typeIdOrItem.clone();
            if (amount !== 1) {
                this.item.amount = amount;
            }
        }
    }

    public static from(item: ItemStack): ItemBuilder {
        return new ItemBuilder(item);
    }

    public setAmount(amount: number): this {
        this.item.amount = amount;
        return this;
    }

    public setName(name: string): this {
        this.item.nameTag = name;
        return this;
    }

    public setLore(lore: string[]): this {
        this.item.setLore(lore);
        return this;
    }

    public addLoreLine(line: string): this {
        const current = this.item.getLore();
        this.item.setLore([...current, line]);
        return this;
    }

    public addEnchantment(typeOrId: string | EnchantmentType, level: number = 1): this {
        const enchantable = this.item.getComponent(ItemComponentTypes.Enchantable) as ItemEnchantableComponent | undefined;
        if (!enchantable) {
            throw new Error(`[ItemBuilder] Item '${this.item.typeId}' is not enchantable.`);
        }

        const type = typeof typeOrId === "string" ? EnchantmentTypes.get(typeOrId) : typeOrId;
        if (!type) {
            throw new Error(`[ItemBuilder] Unknown enchantment '${typeOrId}'.`);
        }

        enchantable.addEnchantment({ type, level });
        return this;
    }

    public setDamage(damage: number): this {
        const durability = this.item.getComponent(ItemComponentTypes.Durability) as ItemDurabilityComponent | undefined;
        if (!durability) {
            throw new Error(`[ItemBuilder] Item '${this.item.typeId}' has no durability component.`);
        }

        durability.damage = Math.min(Math.max(0, damage), durability.maxDurability);
        return this;
    }

    public setKeepOnDeath(keep: boolean = true): this {
        this.item.keepOnDeath = keep;
        return this;
    }

    public setLockMode(mode: ItemLockMode): this {
        this.item.lockMode = mode;
        return this;
    }

    public setCanPlaceOn(blockIds: string[]): this {
        this.item.setCanPlaceOn(blockIds);
        return this;
    }

    public setCanDestroy(blockIds: string[]): this {
        this.item.setCanDestroy(blockIds);
        return this;
    }

    public setDynamicProperty(key: string, value: string | number | boolean | undefined): this {
        this.item.setDynamicProperty(key, value);
        return this;
    }

    public build(): ItemStack {
        return this.item;
    }
}
