import * as mc from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { BaseForm } from "./base-form";

export abstract class ActionForm extends BaseForm {
    private form!: ActionFormData;
    private buttonHandlers!: Map<number, (player: mc.Player) => void>;
    private buttonCount = 0;

    protected abstract build(player: mc.Player, ...args: any[]): void;

    protected setTitle(title: string): void {
        this.form.title(title);
    }

    protected setBody(body: string): void {
        this.form.body(body);
    }

    protected addButton(text: string, iconPath?: string, onClick?: (player: mc.Player) => void): void {
        this.form.button(text, iconPath);
        if (onClick) {
            this.buttonHandlers.set(this.buttonCount, onClick);
        }
        this.buttonCount++;
    }

    public send(player: mc.Player, ...args: any[]): void {
        this.form = new ActionFormData();
        this.buttonHandlers = new Map();
        this.buttonCount = 0;

        this.build(player, ...args);

        this.form.show(player).then(response => {
            if (response.canceled || response.selection === undefined) return;

            let handler = this.buttonHandlers.get(response.selection);
            if (handler) {
                mc.system.run(() => handler(player));
            }
        });
    }
}
