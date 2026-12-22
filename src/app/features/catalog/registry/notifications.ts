import { type SfCatalogEntry } from '../../../shared/sf/catalog-demo/catalog-model';
import { SEVERITY_CHOICES, VARIANT_CHOICES } from './choices';
import { choose, define, flag } from './define';
import { messageDemo, badgeDemo, toastDemo, progressBarDemo, skeletonDemo } from './loaders';
import { PKG } from './pkg';

export const NOTIFICATIONS_ENTRIES: readonly SfCatalogEntry[] = [
  define({
    id: 'message',
    group: 'notifications',
    label: 'Message',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-message/sf-message.ts',
    features: ['Content', 'Content template', 'Severity', 'Variant', 'Icon', 'Dismissible', 'Compact'],
    toggles: [
      choose('severity', 'Severity', SEVERITY_CHOICES, 'Info', 'severity'),
      choose('variant', 'Variant', VARIANT_CHOICES, 'Filled', 'variant'),
      flag('showIcon', 'Icon', { option: 'showIcon', defaultOn: true }),
      flag('dismissible', 'Dismissible', { option: 'dismissible' }),
      flag('compact', 'Compact', { option: 'compact' }),
    ],
    usage: `<app-sf-message content="บันทึกแบบร่างแล้ว" [options]="{ severity: 'Success', variant: 'Filled', showIcon: true }" />`,
    demo: messageDemo,
  }),
  define({
    id: 'badge',
    group: 'notifications',
    label: 'Badge',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-badge/sf-badge.ts',
    features: ['Tone', 'Pill', 'Dot', 'Notification overlay', 'Position'],
    usage: `<app-sf-badge text="3" tone="info" [pill]="true" [overlay]="false" />`,
    demo: badgeDemo,
  }),
  define({
    id: 'toast',
    group: 'notifications',
    label: 'Toast',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-toast/sf-toast.ts',
    features: ['Position', 'Timeout', 'Progress bar', 'Action buttons', 'Newest on top', 'Thai titles'],
    usage: `// inject(SfToastService) — โฮสต์ <app-sf-toast /> ถ้าต้องการกำหนดตำแหน่งเอง\ntoasts.show({ title: 'บันทึกแล้ว', content: 'แบบร่างถูกเก็บ', severity: 'success' });`,
    demo: toastDemo,
  }),
  define({
    id: 'progress-bar',
    group: 'notifications',
    label: 'Progress Bar',
    status: 'wrapped',
    pkg: PKG.progressbar,
    wrapper: 'src/app/shared/sf/sf-progress-bar/sf-progress-bar.ts',
    features: ['Linear', 'Circular', 'Semi circular', 'Indeterminate', 'Buffer', 'Segments', 'Labels', 'Tone'],
    usage: `<app-sf-progress-bar kind="Linear" [value]="40" [showLabel]="true" />`,
    demo: progressBarDemo,
  }),
  define({
    id: 'skeleton',
    group: 'notifications',
    label: 'Skeleton',
    status: 'wrapped',
    pkg: PKG.notifications,
    wrapper: 'src/app/shared/sf/sf-skeleton/sf-skeleton.ts',
    features: ['Text', 'Circle', 'Square', 'Rectangle', 'Shimmer'],
    usage: `<app-sf-skeleton shape="Text" width="100%" shimmerEffect="Wave" />`,
    demo: skeletonDemo,
  }),
];
