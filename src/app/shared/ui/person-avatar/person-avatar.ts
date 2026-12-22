import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

export type PersonAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, var(--brand-1) 0%, var(--brand-3) 100%)',
  'linear-gradient(135deg, var(--teal) 0%, color-mix(in srgb, var(--teal) 70%, var(--on-primary)) 100%)',
  'linear-gradient(135deg, var(--violet) 0%, var(--ai-accent) 100%)',
  'linear-gradient(135deg, var(--amber) 0%, var(--coral) 100%)',
  'linear-gradient(135deg, var(--rose) 0%, color-mix(in srgb, var(--rose) 70%, var(--on-primary)) 100%)',
  'linear-gradient(135deg, var(--cyan) 0%, color-mix(in srgb, var(--cyan) 65%, var(--on-primary)) 100%)',
] as const;

function hashIndex(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) % AVATAR_GRADIENTS.length;
}

/**
 * Initials avatar. `personId` is an opaque string used only to pick a stable color.
 * Pass `avatarUrl` when a picture should be shown; a failed load falls back to initials.
 */
@Component({
  selector: 'app-person-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './person-avatar.html',
  styleUrl: './person-avatar.scss',
})
export class PersonAvatarComponent {
  readonly personId = input<string | null | undefined>(null);
  readonly name = input<string | null | undefined>(null);
  readonly avatarUrl = input<string | null | undefined>(null);
  readonly size = input<PersonAvatarSize>('sm');
  readonly showName = input(false);
  readonly subtitle = input<string | null | undefined>(null);

  private readonly failedUrls = signal<ReadonlySet<string>>(new Set());
  protected readonly imgLoaded = signal(false);

  protected readonly displayName = computed(() => {
    const explicit = this.name()?.trim();
    if (explicit) return explicit;
    return this.personId()?.trim() || '?';
  });

  protected readonly isUnassigned = computed(() => {
    if (this.personId()?.trim()) return false;
    const raw = (this.name() ?? '').trim();
    if (!raw || raw === '-' || raw === '?') return true;
    const lower = raw.toLowerCase();
    return lower === 'unassigned' || lower === 'none' || raw.includes('ยังไม่ระบุ');
  });

  protected readonly initials = computed(() => {
    if (this.isUnassigned()) return '';
    const raw = this.displayName().split('·')[0]?.trim() ?? '';
    if (!raw || raw === '-' || raw === '?') return '';

    const withoutParens = raw.replace(/\([^)]*\)/g, ' ').replace(/\[[^\]]*\]/g, ' ').trim();
    const clean = withoutParens.replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ').trim();
    const words = clean ? clean.split(/\s+/).filter(Boolean) : [];

    if (words.length >= 2) {
      const first = Array.from(words[0]!)[0] ?? '';
      const last = Array.from(words[words.length - 1]!)[0] ?? '';
      return `${first}${last}`.toUpperCase();
    }
    if (words.length === 1) {
      return Array.from(words[0]!).slice(0, 2).join('').toUpperCase();
    }
    return Array.from(raw.replace(/[^\p{L}\p{N}]/gu, '')).slice(0, 2).join('').toUpperCase();
  });

  protected readonly fallbackBg = computed(() => {
    if (this.isUnassigned()) {
      return 'linear-gradient(135deg, var(--muted) 0%, color-mix(in srgb, var(--muted) 65%, var(--on-primary)) 100%)';
    }
    const seed = this.personId()?.trim() || this.displayName() || 'user';
    return AVATAR_GRADIENTS[hashIndex(seed)];
  });

  protected readonly resolvedUrl = computed(() => {
    const url = this.avatarUrl()?.trim() ?? '';
    if (!url || this.failedUrls().has(url)) return '';
    return url;
  });

  protected onImgLoad(event: Event): void {
    const img = event.target as HTMLImageElement | null;
    if (img && img.naturalWidth > 0) {
      this.imgLoaded.set(true);
      return;
    }
    this.onImgError();
  }

  protected onImgError(): void {
    const url = this.avatarUrl()?.trim();
    this.imgLoaded.set(false);
    if (!url) return;
    this.failedUrls.update((current) => {
      if (current.has(url)) return current;
      const next = new Set(current);
      next.add(url);
      return next;
    });
  }
}
