import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { FormFieldComponent } from '../../ui/form-field/form-field';
import {
  SfFormValidatorComponent,
  type SfFormFieldError,
  type SfFormRules,
  type SfFormValidatorOptions,
} from './sf-form-validator';

const RULES: SfFormRules = {
  name: { required: true, minLength: 2 },
  email: { required: true, email: true },
};

@Component({
  selector: 'app-sf-form-validator-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfFormValidatorComponent, FormFieldComponent, ReactiveFormsModule],
  template: `
    <div class="valid-demo">
      <p class="valid-demo__note">
        กฎของ FormValidator กับตัวตรวจของ Reactive Forms ใช้ช่องเดียวกัน
        ข้อความไปอยู่เหนือ hint ของ <code>app-form-field</code>
      </p>
      <app-sf-form-validator
        #validator
        [rules]="rules"
        [formGroup]="group"
        [options]="options()"
        (errorsChange)="errors.set($event)"
        (submitValid)="onSubmitValid($event)"
      >
        <app-form-field label="ชื่อ" hint="อย่างน้อย 2 ตัวอักษร">
          <input name="name" autocomplete="off" [formControl]="group.controls.name" />
        </app-form-field>
        <app-form-field label="อีเมล" hint="เช่น mala@example.com">
          <input name="email" type="email" autocomplete="off" [formControl]="group.controls.email" />
        </app-form-field>
        <app-form-field label="โทร" hint="ไม่บังคับ">
          <input name="phone" type="tel" autocomplete="off" [formControl]="group.controls.phone" />
        </app-form-field>
        <div class="valid-demo__actions">
          <button type="submit" class="e-btn e-primary">ตรวจ</button>
          <button type="button" class="e-btn e-outline" (click)="validator.reset()">ล้าง</button>
        </div>
      </app-sf-form-validator>
      <p class="valid-demo__status">ผลตรวจ: {{ verdict() }}</p>
      @if (errorLine()) {
        <p class="valid-demo__status">{{ errorLine() }}</p>
      }
    </div>
  `,
  styles: `
    .valid-demo { display: flex; flex-direction: column; gap: 12px; max-width: 480px; }
    .valid-demo__note,
    .valid-demo__status { margin: 0; color: var(--muted); font-size: 13px; }
    input {
      width: 100%; box-sizing: border-box; font: inherit; color: var(--ink);
      background: var(--surface); border: 1px solid var(--border-glass); border-radius: 10px; padding: 8px 10px;
    }
    .valid-demo__actions { display: flex; gap: 8px; }
  `,
})
export class SfFormValidatorDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true });

  protected readonly rules = RULES;
  protected readonly group = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true }),
  });
  protected readonly errors = signal<readonly SfFormFieldError[]>([]);
  protected readonly verdict = signal('ยังไม่ตรวจ');
  protected readonly options = computed(() => (this.ctx?.options() ?? {}) as SfFormValidatorOptions);
  protected readonly errorLine = computed(() => this.errors().map((error) => `${error.field}: ${error.message}`).join(' · '));

  protected onSubmitValid(valid: boolean): void {
    this.verdict.set(valid ? 'ผ่าน' : 'ยังไม่ผ่าน');
  }
}
