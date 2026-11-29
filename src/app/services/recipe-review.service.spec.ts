import {TestBed} from '@angular/core/testing';
import {provideHttpClient, withXhr} from '@angular/common/http';
import {HttpTestingController, provideHttpClientTesting} from '@angular/common/http/testing';
import {environment} from '../../environments/environment';
import {RECIPE_ADMIN_KEY_STORAGE, RecipeReviewService} from './recipe-review.service';

describe('RecipeReviewService', () => {
  const url = `${environment.homePageApiUrl}/recipe/pending`;
  let httpTesting: HttpTestingController;

  function create(storedKey: string | null): RecipeReviewService {
    window.localStorage.clear();
    if (storedKey !== null) {
      window.localStorage.setItem(RECIPE_ADMIN_KEY_STORAGE, storedKey);
    }
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()]
    });
    httpTesting = TestBed.inject(HttpTestingController);
    return TestBed.inject(RecipeReviewService);
  }

  afterEach(() => {
    httpTesting.verify();
    window.localStorage.clear();
  });

  it('stays quiet without an admin key', () => {
    const service = create(null);

    expect(service.hasAdminKey).toBe(false);
    httpTesting.expectNone(`${url}/count`);
    expect(service.pendingCount()).toBe(0);
  });

  it('polls the pending count with the admin key', () => {
    const service = create('admin-key');

    const request = httpTesting.expectOne(`${url}/count`);
    expect(request.request.headers.get('X-API-Key')).toBe('admin-key');
    request.flush({pending: 2});

    expect(service.pendingCount()).toBe(2);
  });

  it('clears the badge when the count call fails', () => {
    const service = create('wrong-key');

    httpTesting.expectOne(`${url}/count`).flush({error: 'Unauthorized'}, {status: 401, statusText: 'Unauthorized'});

    expect(service.pendingCount()).toBe(0);
  });

  it('saves a new key and starts polling', () => {
    const service = create(null);

    service.setAdminKey('  new-key  ');

    expect(window.localStorage.getItem(RECIPE_ADMIN_KEY_STORAGE)).toBe('new-key');
    httpTesting.expectOne(`${url}/count`).flush({pending: 1});
    expect(service.pendingCount()).toBe(1);
  });

  it('approves and rejects with the admin key, then refreshes the count', () => {
    const service = create('admin-key');
    httpTesting.expectOne(`${url}/count`).flush({pending: 2});

    service.approve(5).subscribe();
    const approve = httpTesting.expectOne(`${url}/5/approve`);
    expect(approve.request.method).toBe('POST');
    expect(approve.request.headers.get('X-API-Key')).toBe('admin-key');
    approve.flush({id: 5, jsonPayload: '{}', status: 'APPROVED'});
    httpTesting.expectOne(`${url}/count`).flush({pending: 1});

    service.reject(6).subscribe();
    const reject = httpTesting.expectOne(`${url}/6`);
    expect(reject.request.method).toBe('DELETE');
    reject.flush(null);
    httpTesting.expectOne(`${url}/count`).flush({pending: 0});

    expect(service.pendingCount()).toBe(0);
  });
});
