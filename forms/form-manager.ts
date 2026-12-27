import * as mc from "@minecraft/server";
import { BaseForm } from "./base-form";

export class FormManager {
    private knownForms: Map<string, BaseForm> = new Map();
    private injector?: (target: any) => void;

    public setInjector(fn: (target: any) => void) { this.injector = fn; }

    public registerForm(form: BaseForm): void {
        if (this.knownForms.has(form.getId()))
            console.warn("[FormManager] Form " + form.getId() + " already registered!");

        this.injector?.(form);
        this.knownForms.set(form.getId(), form);
    }

    public openForm(player: mc.Player, formId: string, ...args: any[]): void {
        let form = this.knownForms.get(formId);

        if (!form) {
            console.warn("[FormManager] Form " + formId + " not found!");
            return;
        }

        mc.system.run(() => {
            try {
                form.send(player, ...args);
            } catch (error) {
                console.error(`[FormManager] Error: unable open form '${formId}':`, error);
            }
        });
    }
}
