import * as mc from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";
import { BaseForm } from "./base-form";

export abstract class ModalForm extends BaseForm {
    private form!: ModalFormData;

    protected abstract build(player: mc.Player, ...args: any[]): void;
    protected abstract onSubmit(player: mc.Player, values: (string | number | boolean)[], ...args: any[]): void;

    protected setTitle(title: string): void {
        this.form.title(title);
    }

    protected addDropdown(label: string, options: string[], defaultValueIndex?: number): void {
        this.form.dropdown(label, options, { defaultValueIndex });
    }

    protected addSlider(label: string, minimumValue: number, maximumValue: number, valueStep: number, defaultValue?: number): void {
        this.form.slider(label, minimumValue, maximumValue, { defaultValue: defaultValue, valueStep: valueStep });
    }

    protected addToggle(label: string, defaultValue?: boolean): void {
        this.form.toggle(label, { defaultValue });
    }

    protected addTextField(label: string, placeholderText: string, defaultValue?: string): void {
        this.form.textField(label, placeholderText, { defaultValue });
    }

    public send(player: mc.Player, ...args: any[]): void {
        this.form = new ModalFormData();

        this.build(player, ...args);

        this.form.show(player).then(response => {
            if (response.canceled || !response.formValues) return;

            mc.system.run(() => {
                this.onSubmit(player, response.formValues as (string | number | boolean)[], ...args);
            });
        });
    }
}
