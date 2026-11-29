import {Component, inject, OnInit, signal} from '@angular/core';
import {MatDialog} from '@angular/material/dialog';
import {ConfirmationPopupComponent} from '../../components/confirmation-popup/confirmation-popup.component';
import {
  parseSubmittedRecipe,
  PendingRecipe,
  RECIPE_CATEGORIES,
  SubmittedRecipe
} from '../../models/pending-recipe.model';
import {AlertService} from '../../services/alert.service';
import {RecipeReviewService} from '../../services/recipe-review.service';
import {SettingsDialogService} from '../../services/settings-dialog.service';

interface ReviewItem {
  pending: PendingRecipe;
  recipe: SubmittedRecipe | null;
}

@Component({
  selector: 'app-recipes-page',
  templateUrl: './recipes.component.html',
  styleUrls: ['./recipes.component.scss']
})
export class RecipesComponent implements OnInit {
  review = inject(RecipeReviewService);
  private dialog = inject(MatDialog);
  private alertService = inject(AlertService);
  private settingsDialog = inject(SettingsDialogService);

  readonly items = signal<ReviewItem[]>([]);
  readonly loading = signal(false);
  readonly failed = signal(false);
  readonly busyId = signal<number | null>(null);

  ngOnInit(): void {
    this.load();
  }

  get waiting(): ReviewItem[] {
    return this.items().filter(item => item.pending.status === 'PENDING');
  }

  get approved(): ReviewItem[] {
    return this.items().filter(item => item.pending.status === 'APPROVED');
  }

  load(): void {
    if (!this.review.hasAdminKey) {
      return;
    }
    this.loading.set(true);
    this.failed.set(false);
    this.review.getRecipes().subscribe({
      next: recipes => {
        this.items.set(recipes.map(pending => ({pending, recipe: parseSubmittedRecipe(pending)})));
        this.loading.set(false);
      },
      error: () => {
        this.failed.set(true);
        this.loading.set(false);
      }
    });
    this.review.refreshCount();
  }

  approve(item: ReviewItem): void {
    this.busyId.set(item.pending.id);
    this.review.approve(item.pending.id).subscribe({
      next: approved => {
        this.items.update(items => items.map(i => i.pending.id === approved.id ? {...i, pending: approved} : i));
        this.busyId.set(null);
        this.alertService.success(`Approved ${this.title(item)}. It goes live on the next family-recipes run.`);
      },
      error: () => {
        this.busyId.set(null);
        this.alertService.error(`Couldn't approve ${this.title(item)}.`);
      }
    });
  }

  reject(item: ReviewItem): void {
    this.dialog.open(ConfirmationPopupComponent, {
      data: {label: `Reject and delete ${this.title(item)}?`},
      id: 'confirmation-modal',
      width: '420px',
      maxWidth: 'calc(100vw - 32px)'
    }).afterClosed().subscribe(confirmed => {
      if (!confirmed) {
        return;
      }
      this.busyId.set(item.pending.id);
      this.review.reject(item.pending.id).subscribe({
        next: () => {
          this.items.update(items => items.filter(i => i.pending.id !== item.pending.id));
          this.busyId.set(null);
          this.alertService.success(`Rejected ${this.title(item)}.`);
        },
        error: () => {
          this.busyId.set(null);
          this.alertService.error(`Couldn't reject ${this.title(item)}.`);
        }
      });
    });
  }

  openSettings(): void {
    this.settingsDialog.open();
  }

  title(item: ReviewItem): string {
    return item.recipe?.name?.trim() || `recipe #${item.pending.id}`;
  }

  category(item: ReviewItem): string {
    return RECIPE_CATEGORIES[item.recipe?.category ?? 0] ?? 'No category';
  }
}
