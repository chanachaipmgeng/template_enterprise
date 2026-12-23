import { ChangeDetectionStrategy, Component, computed, inject, input, viewChild } from '@angular/core';
import {
  BarcodeExportType,
  BarcodeGeneratorComponent,
  BarcodeGeneratorModel,
  BarcodeGeneratorModule,
  BarcodeType,
  DataMatrixGeneratorComponent,
  DataMatrixGeneratorModel,
  DataMatrixGeneratorModule,
  ErrorCorrectionLevel,
  QRCodeGeneratorComponent,
  QRCodeGeneratorModel,
  QRCodeGeneratorModule,
  QRCodeVersion,
} from '@syncfusion/ej2-angular-barcode-generator';
import { ThemeService } from '../../../core/theme.service';
import { MotionInput, MotionWrapperComponent } from '../../motion/motion-wrapper';
import { chartPalette } from '../chart-template';
import { applyUnboundSfOptions } from '../sf-options';

export type SfBarcodeKind = 'barcode' | 'qrcode' | 'datamatrix';

const BARCODE_BOUND = ['width', 'height', 'value', 'type', 'displayText', 'foreColor', 'backgroundColor', 'mode'];
const QR_BOUND = ['width', 'height', 'value', 'displayText', 'foreColor', 'backgroundColor', 'errorCorrectionLevel', 'version', 'mode'];
const MATRIX_BOUND = ['width', 'height', 'value', 'displayText', 'foreColor', 'backgroundColor', 'mode', 'size'];

@Component({
  selector: 'app-sf-barcode',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BarcodeGeneratorModule, QRCodeGeneratorModule, DataMatrixGeneratorModule, MotionWrapperComponent],
  template: `
    <app-motion-wrapper [config]="motion()" variant="none" [refreshKey]="value()">
      @switch (kind()) {
        @case ('qrcode') {
          <ejs-qrcodegenerator
            #qr
            [width]="width()"
            [height]="height()"
            [value]="value()"
            [foreColor]="resolvedFore()"
            [backgroundColor]="resolvedBack()"
            [displayText]="resolvedText()"
            [errorCorrectionLevel]="errorCorrectionLevel()"
            [version]="version()"
          />
        }
        @case ('datamatrix') {
          <ejs-datamatrixgenerator
            #matrix
            [width]="width()"
            [height]="height()"
            [value]="value()"
            [foreColor]="resolvedFore()"
            [backgroundColor]="resolvedBack()"
            [displayText]="resolvedText()"
          />
        }
        @default {
          <ejs-barcodegenerator
            #barcode
            [width]="width()"
            [height]="height()"
            [value]="value()"
            [type]="type()"
            [foreColor]="resolvedFore()"
            [backgroundColor]="resolvedBack()"
            [displayText]="resolvedText()"
          />
        }
      }
    </app-motion-wrapper>
  `,
  styles: `:host { display: inline-block; max-width: 100%; }`,
})
export class SfBarcodeComponent {
  private readonly theme = inject(ThemeService);
  private readonly barcodeRef = viewChild<BarcodeGeneratorComponent>('barcode');
  private readonly qrRef = viewChild<QRCodeGeneratorComponent>('qr');
  private readonly matrixRef = viewChild<DataMatrixGeneratorComponent>('matrix');

  readonly kind = input<SfBarcodeKind>('barcode');
  readonly value = input('');
  readonly type = input<BarcodeType>('Code128');
  readonly showText = input(true);
  readonly text = input('');
  readonly width = input('240px');
  readonly height = input('120px');
  readonly foreColor = input('');
  readonly backgroundColor = input('');
  readonly errorCorrectionLevel = input(ErrorCorrectionLevel.Medium);
  /** Leave unset for automatic sizing: Syncfusion treats any defined value, even `QRCodeVersion.Auto` (0), as user-chosen and fails to encode. */
  readonly version = input<QRCodeVersion | undefined>(undefined);
  /** The symbol is measured by its host, so the entrance motion stays off. */
  readonly motion = input<MotionInput>('none');
  readonly options = input<Partial<BarcodeGeneratorModel & QRCodeGeneratorModel & DataMatrixGeneratorModel>>({});

  protected readonly resolvedFore = computed(() => this.options().foreColor || this.foreColor() || chartPalette(this.theme.isDark())[0]);
  protected readonly resolvedBack = computed(() => this.options().backgroundColor || this.backgroundColor() || 'transparent');
  protected readonly resolvedText = computed(() => this.options().displayText ?? {
    text: this.text(),
    visibility: this.showText(),
  });

  constructor() {
    applyUnboundSfOptions(this.barcodeRef, this.options, BARCODE_BOUND);
    applyUnboundSfOptions(this.qrRef, this.options, QR_BOUND);
    applyUnboundSfOptions(this.matrixRef, this.options, MATRIX_BOUND);
  }

  exportImage(fileName = 'barcode', type: BarcodeExportType = 'PNG'): void {
    this.active()?.exportImage(fileName, type);
  }

  exportBase64(type: BarcodeExportType = 'PNG'): Promise<string> {
    const active = this.active();
    if (!active) return Promise.resolve('');
    return active.exportAsBase64Image(type);
  }

  private active(): BarcodeGeneratorComponent | QRCodeGeneratorComponent | DataMatrixGeneratorComponent | undefined {
    return this.barcodeRef() ?? this.qrRef() ?? this.matrixRef();
  }
}
