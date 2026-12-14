import * as mc from "@minecraft/server";
import { FormCancelationReason, ModalFormData } from "@minecraft/server-ui";
import { BaseForm } from "./base-form";

export abstract class ModalForm extends BaseForm {
    private currentForm: ModalFormData | null = null;

    protected abstract build(player: mc.Player, ...args: any[]): void;
    protected abstract onSubmit(player: mc.Player, values: (string | number | boolean)[], ...args: any[]): void;

    private getForm(): ModalFormData {
        if (!this.currentForm) {
            throw new Error("[ModalForm] Builder methods can only be called inside build()");
        }
        return this.currentForm;
    }

    protected setTitle(title: string): void {
        this.getForm().title(title);
    }

    protected addDropdown(label: string, options: string[], defaultValueIndex?: number): void {
        this.getForm().dropdown(label, options, { defaultValueIndex });
    }

    protected addSlider(label: string, minimumValue: number, maximumValue: number, valueStep: number, defaultValue?: number): void {
        this.getForm().slider(label, minimumValue, maximumValue, { defaultValue, valueStep });
    }

    protected addToggle(label: string, defaultValue?: boolean): void {
        this.getForm().toggle(label, { defaultValue });
    }

    protected addTextField(label: string, placeholderText: string, defaultValue?: string): void {
        this.getForm().textField(label, placeholderText, { defaultValue });
    }

    public send(player: mc.Player, ...args: any[]): void {
        const form = new ModalFormData();

        this.currentForm = form;
        try {
            this.build(player, ...args);
        } finally {
            this.currentForm = null;
        }

        this.showWithRetry(player, form, 0, ...args);
    }

    private showWithRetry(player: mc.Player, form: ModalFormData, attempt: number, ...args: any[]): void {
        form.show(player).then((response) => {
            if (response.canceled) {
                if (response.cancelationReason === FormCancelationReason.UserBusy && attempt < 5) {
                    mc.system.runTimeout(() => this.showWithRetry(player, form, attempt + 1, ...args), 5);
                }
                return;
            }

            if (!response.formValues) return;

            mc.system.run(() => {
                this.onSubmit(player, response.formValues as (string | number | boolean)[], ...args);
            });
        });
    }
}
