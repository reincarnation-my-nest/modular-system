<div align="center">
  <img src="./assets/banner.png" alt="astro" width="480" />
</div>

# @astro-mc/core

Modular TypeScript framework for **Minecraft Bedrock Script API** (`@minecraft/server`).

---

- [Installation](#installation)
- [Quick Start](#quick-start)
- [Packages](#packages)

## Installation

```bash
npm install @astro-mc/core
```

## Quick Start

Initialize `ModuleManager` at your entry point and register your modules:

```typescript
import { ModuleManager } from "@astro-mc/core";
import { ExampleModule } from "./modules/example-module";

const manager = new ModuleManager();
manager.registerModule(new ExampleModule(manager));
```

Create a module with typed commands and event listeners:

```typescript
import { CustomCommandParamType, Player } from "@minecraft/server";
import { BaseModule, CustomPlayerBreakBlockBeforeEvent, EventHandler, MCEvents, PlayerCommand } from "@astro-mc/core";

class PingCommand extends PlayerCommand {
    public getName(): string {
        return "ping";
    }

    public getDescription(): string {
        return "Check server response";
    }

    public executePlayer(player: Player): void {
        player.sendMessage("Pong!");
    }
}

export class ExampleModule extends BaseModule {
    public getName(): string {
        return "Example";
    }

    public getVersion(): string {
        return "1.0.0";
    }

    public onEnable(): void {
        this.getManager().getCommandManager().register(new PingCommand());
        this.getManager().getEventManager().registerEvents(this);
    }

    public onDisable(): void {}

    @EventHandler(MCEvents.PlayerBreakBlockBefore)
    public onBlockBreak(event: CustomPlayerBreakBlockBeforeEvent): void {
        event.setCancel(true);
    }
}
```

## Packages

- `@astro-mc/events-dumper` — AST event wrapper generator for `@minecraft/server`.
- `@astro-mc/storage-helper` — Typed storage abstraction with driver support and in-memory caching.
- `@astro-mc/storage-server` — Lightweight SQLite HTTP storage server for BDS.
- `@astro-mc/translation-system` — Strings translation system
