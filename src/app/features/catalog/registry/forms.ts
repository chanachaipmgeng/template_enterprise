import { type SfCatalogEntry } from '../../../shared/sf/catalog-demo/catalog-model';
import { define } from './define';
import { formValidatorDemo, queryBuilderDemo, formBuilderDemo, formRendererDemo } from './loaders';
import { PKG } from './pkg';

export const FORMS_ENTRIES: readonly SfCatalogEntry[] = [
  define({
    id: 'form-validation',
    group: 'forms',
    label: 'Form Validation',
    status: 'wrapped',
    pkg: PKG.inputs,
    wrapper: 'src/app/shared/sf/sf-form-validator/sf-form-validator.ts',
    features: ['Rules map', 'Custom validators', 'Error placement', 'Reactive forms adapter'],
    usage: `<app-sf-form-validator [rules]="rules" [formGroup]="form" [placeInFormField]="true">\n  <!-- ช่องที่มี name ตรงกับ rules -->\n</app-sf-form-validator>`,
    demo: formValidatorDemo,
  }),
  define({
    id: 'query-builder',
    group: 'forms',
    label: 'Query Builder',
    status: 'wrapped',
    pkg: PKG.querybuilder,
    wrapper: 'src/app/shared/sf/sf-query-builder/sf-query-builder.ts',
    features: ['Columns', 'Rule groups', 'Operators', 'SQL export', 'Mongo export', 'Templates'],
    usage: `<app-sf-query-builder [columns]="columns" [rule]="rule()" (ruleChange)="rule.set($event)" />`,
    demo: queryBuilderDemo,
  }),
  define({
    id: 'form-builder',
    group: 'forms',
    label: 'Form Builder',
    status: 'missing',
    preview: true,
    pkg: PKG.formbuilder,
    pkgVerified: false,
    pkgNote: 'ไม่มีรุ่น 32.2.x (แพ็กเกจเริ่มที่ 35.1.37) จึงยังไม่ติดตั้ง placeholder อยู่ที่ src/app/shared/sf/sf-form-builder/sf-form-builder.ts หลัง SF_PREVIEW_ENABLED',
    features: ['Field palette', 'Drag-drop layout', 'Schema JSON'],
    usage: `// placeholder: src/app/shared/sf/sf-form-builder/sf-form-builder.ts\n// แพ็กเกจเริ่มที่ 35.1.37 — ไม่มีในสาย 32.2.x\n// <app-sf-form-builder /> แสดงช่องว่าง Preview เมื่อ SF_PREVIEW_ENABLED`,
    demo: formBuilderDemo,
  }),
  define({
    id: 'form-renderer',
    group: 'forms',
    label: 'Form Renderer',
    status: 'missing',
    preview: true,
    pkg: PKG.formrenderer,
    pkgVerified: false,
    pkgNote: 'ไม่มีรุ่น 32.2.x (แพ็กเกจเริ่มที่ 34.2.2) จึงยังไม่ติดตั้ง placeholder อยู่ที่ src/app/shared/sf/sf-form-renderer/sf-form-renderer.ts หลัง SF_PREVIEW_ENABLED',
    features: ['Schema JSON', 'Validation', 'Submit'],
    usage: `// placeholder: src/app/shared/sf/sf-form-renderer/sf-form-renderer.ts\n// แพ็กเกจเริ่มที่ 34.2.2 — ไม่มีในสาย 32.2.x\n// <app-sf-form-renderer [schema]="schema" /> แสดงช่องว่าง Preview เมื่อ SF_PREVIEW_ENABLED`,
    demo: formRendererDemo,
  }),
];
