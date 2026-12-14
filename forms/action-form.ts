import * as mc from "@minecraft/server";
import { ActionFormData, FormCancelationReason } from "@minecraft/server-ui";
import { BaseForm } from "./base-form";

interface ActionFormContext {
    form: ActionFormData;
    handlers: Map<number, (player: mc.Player) => void>;
    buttonCount: number;
}

export abstract class ActionForm extends BaseForm {
    private currentContext: ActionFormContext | null = null;

    protected abstract build(player: mc.Player, ...args: any[]): void;

    private getContext(): ActionFormContext {
        if (!this.currentContext) {
            throw new Error("[ActionForm] Builder methods can only be called inside build()");
        }
        return this.currentContext;
    }

    protected setTitle(title: string): void {
        this.getContext().form.title(title);
    }

    protected setBody(body: string): void {
        this.getContext().form.body(body);
    }

    protected addButton(text: string, iconPath?: string, onClick?: (player: mc.Player) => void): void {
        const ctx = this.getContext();
        ctx.form.button(text, iconPath);
        if (onClick) {
            ctx.handlers.set(ctx.buttonCount, onClick);
        }
        ctx.buttonCount++;
    }

    public send(player: mc.Player, ...args: any[]): void {
        const ctx: ActionFormContext = {
            form: new ActionFormData(),
            handlers: new Map(),
            buttonCount: 0
        };

        this.currentContext = ctx;
        try {
            this.build(player, ...args);
        } finally {
            this.currentContext = null;
        }

        this.showWithRetry(player, ctx, 0);
    }

    private showWithRetry(player: mc.Player, ctx: ActionFormContext, attempt: number): void {
        ctx.form.show(player).then((response) => {
            if (response.canceled) {
                if (response.cancelationReason === FormCancelationReason.UserBusy && attempt < 5) {
                    mc.system.runTimeout(() => this.showWithRetry(player, ctx, attempt + 1), 5);
                }
                return;
            }

            if (response.selection === undefined) return;

            const handler = ctx.handlers.get(response.selection);
            if (handler) {
                mc.system.run(() => handler(player));
            }
        });
    }
}
