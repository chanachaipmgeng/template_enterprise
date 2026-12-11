import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CatalogDemoContext } from '../../../features/catalog/catalog-demo.context';
import { CatalogVariant, CatalogVariants } from '../../../features/catalog/catalog-variants';
import { catalogOn, type SfCatalogToggleSource } from '../sf-catalog-demo';
import {
  SF_MAPS_EXPORT_PROVIDERS,
  SF_MAPS_NAVIGATION_PROVIDERS,
  SF_MAPS_SELECTION_PROVIDERS,
  SfMapsComponent,
  type SfMapBubble,
  type SfMapColorBand,
  type SfMapMarker,
} from './sf-maps';

interface RegionMock {
  name: string;
  west: number;
  south: number;
  east: number;
  north: number;
  density: number;
  value: number;
}

const REGIONS: RegionMock[] = [
  { name: 'เชียงใหม่', west: 98.4, south: 18.2, east: 99.6, north: 19.4, density: 42, value: 18 },
  { name: 'ขอนแก่น', west: 102.4, south: 16.0, east: 103.4, north: 16.9, density: 55, value: 24 },
  { name: 'กรุงเทพมหานคร', west: 100.3, south: 13.5, east: 100.9, north: 14.0, density: 86, value: 40 },
  { name: 'สงขลา', west: 100.2, south: 6.7, east: 101.1, north: 7.5, density: 31, value: 14 },
];

const SHAPES = {
  type: 'FeatureCollection',
  features: REGIONS.map((region) => ({
    type: 'Feature',
    properties: { name: region.name },
    geometry: {
      type: 'Polygon',
      coordinates: [[
        [region.west, region.south],
        [region.east, region.south],
        [region.east, region.north],
        [region.west, region.north],
        [region.west, region.south],
      ]],
    },
  })),
};

const DATA = REGIONS.map(({ name, density }) => ({ name, density }));

const MARKERS: SfMapMarker[] = REGIONS.map((region) => ({
  name: region.name,
  latitude: (region.south + region.north) / 2,
  longitude: (region.west + region.east) / 2,
}));

const BUBBLES: SfMapBubble[] = REGIONS.map((region) => ({
  name: region.name,
  value: region.value,
  latitude: (region.south + region.north) / 2,
  longitude: (region.west + region.east) / 2 + 0.2,
}));

const BANDS: SfMapColorBand[] = [
  { from: 0, to: 40, color: '#c7d2fe', label: 'ต่ำ' },
  { from: 40, to: 70, color: '#6366f1', label: 'กลาง' },
  { from: 70, to: 100, color: '#312e81', label: 'สูง' },
];

@Component({
  selector: 'app-sf-maps-catalog-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SfMapsComponent, CatalogVariants, CatalogVariant],
  providers: [...SF_MAPS_NAVIGATION_PROVIDERS, ...SF_MAPS_SELECTION_PROVIDERS, ...SF_MAPS_EXPORT_PROVIDERS],
  template: `
    <app-catalog-variants>
      <app-catalog-variant label="ตามตัวเลือก">
        <app-sf-maps
          [shapeData]="shapes"
          shapePropertyPath="name"
          [data]="data"
          colorValuePath="density"
          [colorMapping]="bands"
          [markers]="markers()"
          [bubbles]="bubbles()"
          [zoom]="zoom()"
          projection="Mercator"
          height="340px"
          motion="none"
        />
      </app-catalog-variant>
      <app-catalog-variant label="ไม่มีหมุด">
        <app-sf-maps
          [shapeData]="shapes"
          shapePropertyPath="name"
          [data]="data"
          colorValuePath="density"
          [colorMapping]="bands"
          [markers]="shapeMarkers"
          [bubbles]="shapeBubbles"
          [zoom]="false"
          projection="Mercator"
          height="240px"
          motion="none"
        />
      </app-catalog-variant>
    </app-catalog-variants>
  `,
})
export class SfMapsCatalogDemo {
  private readonly ctx = inject(CatalogDemoContext, { optional: true }) as SfCatalogToggleSource | null;
  protected readonly shapes = SHAPES;
  protected readonly data = DATA;
  protected readonly bands = BANDS;
  protected readonly shapeMarkers: SfMapMarker[] = [];
  protected readonly shapeBubbles: SfMapBubble[] = [];
  protected readonly zoom = computed(() => catalogOn(this.ctx, 'zoom', true));
  protected readonly markers = computed(() => (catalogOn(this.ctx, 'markers', true) ? MARKERS : []));
  protected readonly bubbles = computed(() => (catalogOn(this.ctx, 'bubbles', true) ? BUBBLES : []));
}
