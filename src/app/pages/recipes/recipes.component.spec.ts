import {ComponentFixture, TestBed} from '@angular/core/testing';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {environment} from '../../../environments/environment';
import {RECIPE_ADMIN_KEY_STORAGE} from '../../services/recipe-review.service';
import {RecipesComponent} from './recipes.component';

describe('RecipesComponent', () => {
  const url = `${environment.homePageApiUrl}/recipe/pending`;
  let fixture: ComponentFixture<RecipesComponent>;
  let httpTesting: HttpTestingController;

  async function setUp(storedKey: string | null): Promise<void> {
    window.localStorage.clear();
    if (storedKey !== null) {
      window.localStorage.setItem(RECIPE_ADMIN_KEY_STORAGE, storedKey);
    }
    await TestBed.configureTestingModule({
      imports: [RecipesComponent],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()]
    }).compileComponents();
    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(RecipesComponent);
    fixture.detectChanges();
  }

  afterEach(() => {
    httpTesting.verify();
    window.localStorage.clear();
  });

  it('asks for the admin key when none is set', async () => {
    await setUp(null);

    expect(fixture.nativeElement.querySelector('[data-no-key]')).toBeTruthy();
    httpTesting.expectNone(url);
  });

  it('lists waiting recipes and flags unreadable ones', async () => {
    await setUp('admin-key');

    httpTesting.match(`${url}/count`).forEach(request => request.flush({pending: 2}));
    httpTesting.expectOne(url).flush([
      {id: 1, status: 'PENDING', jsonPayload: JSON.stringify({name: 'Chili', author: 'Ryan', category: 3, ingredients: [{amount: 1, name: 'onion'}], instructions: 'Cook it'})},
      {id: 2, status: 'PENDING', jsonPayload: '{name=Old}'},
      {id: 3, status: 'APPROVED', jsonPayload: JSON.stringify({name: 'Pie'})},
    ]);
    fixture.detectChanges();

    const names = [...fixture.nativeElement.querySelectorAll('[data-recipe-name]')].map((el: Element) => el.textContent?.trim());
    expect(names).toEqual(['Chili', 'recipe #2']);
    expect(fixture.nativeElement.textContent).toContain('Meats & Main Dishes');
    expect(fixture.nativeElement.querySelector('[data-unreadable]')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('[data-approved-list]').textContent).toContain('Pie');
  });
});
