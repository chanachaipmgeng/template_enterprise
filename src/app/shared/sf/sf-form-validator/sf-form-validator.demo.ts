import { ChangeDetectionStrategy, Component, afterNextRender, computed, inject, signal, viewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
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
  imports: [SfFormValidatorComponent, FormFieldComponent, ReactiveFormsModule, CatalogVariants, CatalogVariant],
  template: `
    <div class="valid-demo">
      <p class="valid-demo__note">
        กฎของ FormValidator กับตัวตรวจของ Reactive Forms ใช้ช่องเดียวกัน
        ข้อความไปอยู่เหนือ hint ของ <code>app-form-field</code>
      </p>
      <app-catalog-variants>
        <app-catalog-variant label="ตามตัวเลือก">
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
        </app-catalog-variant>
        <app-catalog-variant label="ข้อมูลครบ">
          <app-sf-form-validator #validForm [rules]="rules" [formGroup]="validGroup">
            <app-form-field label="ชื่อ" hint="อย่างน้อย 2 ตัวอักษร">
              <input name="name" autocomplete="off" [formControl]="validGroup.controls.name" />
            </app-form-field>
            <app-form-field label="อีเมล" hint="เช่น mala@example.com">
              <input name="email" type="email" autocomplete="off" [formControl]="validGroup.controls.email" />
            </app-form-field>
            <app-form-field label="โทร" hint="ไม่บังคับ">
              <input name="phone" type="tel" autocomplete="off" [formControl]="validGroup.controls.phone" />
            </app-form-field>
          </app-sf-form-validator>
          <p class="valid-demo__status">ผลตรวจ: {{ validVerdict() }}</p>
        </app-catalog-variant>
        <app-catalog-variant label="ข้อมูลไม่ครบ">
          <app-sf-form-validator
            #invalidForm
            [rules]="rules"
            [formGroup]="invalidGroup"
            (errorsChange)="invalidErrors.set($event)"
          >
            <app-form-field label="ชื่อ" hint="อย่างน้อย 2 ตัวอักษร">
              <input name="name" autocomplete="off" [formControl]="invalidGroup.controls.name" />
            </app-form-field>
            <app-form-field label="อีเมล" hint="เช่น mala@example.com">
              <input name="email" type="email" autocomplete="off" [formControl]="invalidGroup.controls.email" />
            </app-form-field>
            <app-form-field label="โทร" hint="ไม่บังคับ">
              <input name="phone" type="tel" autocomplete="off" [formControl]="invalidGroup.controls.phone" />
            </app-form-field>
          </app-sf-form-validator>
          <p class="valid-demo__status">ผลตรวจ: {{ invalidVerdict() }}</p>
          @if (invalidLine()) {
            <p class="valid-demo__status">{{ invalidLine() }}</p>
          }
        </app-catalog-variant>
      </app-catalog-variants>
    </div>
  `,
  styles: `
    .valid-demo { display: flex; flex-direction: column; gap: var(--space-3); max-width: 480px; }
    .valid-demo__note,
    .valid-demo__status { margin: 0; color: var(--muted); font-size: var(--text-sm); }
    input {
      width: 100%; box-sizing: border-box; font: inherit; color: var(--ink);
      background: var(--surface); border: 1px solid var(--border-glass); border-radius: var(--radius-sm); padding: var(--space-2) var(--space-2-5);
    }
    .valid-demo__actions { display: flex; gap: var(--space-2); }
  `,
})
export class SfFormValidatorDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true });
  private readonly validRef = viewChild<SfFormValidatorComponent>('validForm');
  private readonly invalidRef = viewChild<SfFormValidatorComponent>('invalidForm');

  protected readonly rules = RULES;
  protected readonly group = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true }),
  });
  protected readonly validGroup = new FormGroup({
    name: new FormControl('มาลา ศรีสุข', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('mala@example.com', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('0812345678', { nonNullable: true }),
  });
  protected readonly invalidGroup = new FormGroup({
    name: new FormControl('ก', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    email: new FormControl('ไม่ใช่อีเมล', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    phone: new FormControl('', { nonNullable: true }),
  });
  protected readonly errors = signal<readonly SfFormFieldError[]>([]);
  protected readonly invalidErrors = signal<readonly SfFormFieldError[]>([]);
  protected readonly verdict = signal('ยังไม่ตรวจ');
  protected readonly validVerdict = signal('กำลังตรวจ');
  protected readonly invalidVerdict = signal('กำลังตรวจ');
  protected readonly options = computed(() => (this.ctx?.options() ?? {}) as SfFormValidatorOptions);
  protected readonly errorLine = computed(() => this.errors().map((error) => `${error.field}: ${error.message}`).join(' · '));
  protected readonly invalidLine = computed(() =>
    this.invalidErrors().map((error) => `${error.field}: ${error.message}`).join(' · '),
  );

  constructor() {
    afterNextRender(() => {
      window.setTimeout(() => {
        const valid = this.validRef();
        const invalid = this.invalidRef();
        if (valid) this.validVerdict.set(valid.validate() ? 'ผ่าน' : 'ยังไม่ผ่าน');
        if (invalid) this.invalidVerdict.set(invalid.validate() ? 'ผ่าน' : 'ยังไม่ผ่าน');
      });
    });
  }

  protected onSubmitValid(valid: boolean): void {
    this.verdict.set(valid ? 'ผ่าน' : 'ยังไม่ผ่าน');
  }
}
