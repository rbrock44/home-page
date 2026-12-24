import {Component, OnDestroy, OnInit, inject} from '@angular/core';
import { UntypedFormControl, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import {Subscription} from 'rxjs';
import {debounceTime, filter} from 'rxjs/operators';
import {AlertService} from 'src/app/services/alert.service';
import {ConfirmationPopupComponent} from 'src/app/components/confirmation-popup/confirmation-popup.component';
import {SettingsService} from 'src/app/services/settings.service';
import {RecipeReviewService} from 'src/app/services/recipe-review.service';
import {
  ACTION_CANCELLED_MESSAGE,
  COLOR_OPTIONS,
  RESET_EVERYTHING_MESSAGE,
  RESET_SETTINGS_SUCCESS_MESSAGE
} from "../../constants/constants";
import {DateService} from "../../services/date.service";
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatFormField, MatError, MatSuffix } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { ShowCheckboxComponent } from '../show-checkbox/show-checkbox.component';
import { MatSelect, MatSelectTrigger, MatOption } from '@angular/material/select';
import { NgStyle } from '@angular/common';

@Component({
    selector: 'app-settings-popup',
    templateUrl: './settings-popup.component.html',
    styleUrls: ['./settings-popup.component.scss'],
    imports: [MatFormField, MatInput, FormsModule, ReactiveFormsModule, MatError, MatSuffix, ShowCheckboxComponent, MatSelect, MatSelectTrigger, NgStyle, MatOption]
})
export class SettingsPopupComponent implements OnInit, OnDestroy {
  colors = COLOR_OPTIONS;

  refreshRateControl: UntypedFormControl = new UntypedFormControl('', [
    Validators.min(1),
    Validators.max(1000),
    Validators.pattern('^[0-9.]*$'),
    Validators.required
  ]);

  titleControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  showTitleControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  showFootballControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  showBasketballControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  showMmaControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  showAuctionsControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  showLinksControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  colorControl: UntypedFormControl = new UntypedFormControl('', [Validators.required]);
  recipeAdminKeyControl: UntypedFormControl = new UntypedFormControl('');

  private recipeReview = inject(RecipeReviewService);

  private subscriptions: Subscription[] = [];

  // set when shown as the settings popup; absent when rendered on its own
  readonly dialogRef = inject(MatDialogRef<SettingsPopupComponent>, {optional: true});

  constructor(public dialog: MatDialog,
              private alertService: AlertService,
              private dateService: DateService,
              public settingsService: SettingsService) {
  }

  ngOnInit() {
    this.applySettingsValuesToFormControls();

    // Booleans and dropdowns are always valid, so they save the instant they change.
    this.subscriptions.push(
      this.showTitleControl.valueChanges.subscribe(value => this.settingsService.updateSetting({showTitle: value})),
      this.showBasketballControl.valueChanges.subscribe(value => this.settingsService.updateSetting({showBasketball: value})),
      this.showFootballControl.valueChanges.subscribe(value => this.settingsService.updateSetting({showFootball: value})),
      this.showMmaControl.valueChanges.subscribe(value => this.settingsService.updateSetting({showMma: value})),
      this.showAuctionsControl.valueChanges.subscribe(value => this.settingsService.updateSetting({showAuctions: value})),
      this.showLinksControl.valueChanges.subscribe(value => this.settingsService.updateSetting({showLinks: value})),
    );

    // Text/number fields debounce and only save once the value is valid, so a
    // half-typed title or an out-of-range refresh rate never gets persisted.
    this.subscriptions.push(
      this.titleControl.valueChanges.pipe(
        debounceTime(400),
        filter(() => this.titleControl.valid),
      ).subscribe(value => this.settingsService.updateSetting({title: value})),
      this.refreshRateControl.valueChanges.pipe(
        debounceTime(400),
        filter(() => this.refreshRateControl.valid),
      ).subscribe(value => this.settingsService.updateSetting({refreshRate: +value})),
      this.recipeAdminKeyControl.valueChanges.pipe(
        debounceTime(400),
      ).subscribe(value => this.recipeReview.setAdminKey(value ?? '')),
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(subscription => subscription.unsubscribe());
  }

  close(): void {
    this.dialogRef?.close();
  }

  resetEverything(): void {
    const dialogRef = this.dialog.open(ConfirmationPopupComponent, {
      data: {
        label: RESET_EVERYTHING_MESSAGE
      },
      id: 'confirmation-modal',
      // fixed width on desktop, but never wider than the screen minus a 16px gutter each side
      width: '420px',
      maxWidth: 'calc(100vw - 32px)'
    });
    if (dialogRef) {
      dialogRef.afterClosed().subscribe(shouldReset => {
        if (shouldReset) {
          this.settingsService.resetEverything();
          this.applySettingsValuesToFormControls();
          this.alertService.success(RESET_SETTINGS_SUCCESS_MESSAGE);
        } else {
          this.alertService.warn(ACTION_CANCELLED_MESSAGE);
        }
      });
    }
  }

  applySettingsValuesToFormControls(): void {
    this.showTitleControl.setValue(this.settingsService.showTitle);
    this.showBasketballControl.setValue(this.settingsService.showBasketball);
    this.showFootballControl.setValue(this.settingsService.showFootball);
    this.showMmaControl.setValue(this.settingsService.showMma);
    this.showAuctionsControl.setValue(this.settingsService.showAuctions);
    this.showLinksControl.setValue(this.settingsService.showLinks);

    this.titleControl.setValue(this.settingsService.title);
    this.refreshRateControl.setValue(this.settingsService.refreshRate);

    this.colorControl.setValue(this.settingsService.color);
    this.recipeAdminKeyControl.setValue(this.recipeReview.adminKey, {emitEvent: false});
  }

  setColor(): void {
    this.settingsService.setColor(this.colorControl.value);
  }

  getBackgroundColor(value: string): string {
    return 'var(' + value + 40 + ')';
  }

  get selectedColorName(): string {
    return this.colors.find(color => color.value === this.colorControl.value)?.name ?? '';
  }
}
