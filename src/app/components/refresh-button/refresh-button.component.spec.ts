import {ComponentFixture, TestBed} from '@angular/core/testing';
import {RefreshButtonComponent} from "./refresh-button.component";

describe('RefreshButtonComponent', () => {
  let fixture: ComponentFixture<RefreshButtonComponent>;
  let button: HTMLButtonElement;
  let refreshes: number;

  beforeEach(async () => {
    await TestBed.configureTestingModule({imports: [RefreshButtonComponent]}).compileComponents();

    fixture = TestBed.createComponent(RefreshButtonComponent);
    fixture.componentRef.setInput('label', 'auctions');
    refreshes = 0;
    fixture.componentInstance.refresh.subscribe(() => refreshes++);
    fixture.detectChanges();
    button = fixture.nativeElement.querySelector('button');
  });

  it('is labelled with what it refreshes', () => {
    expect(button.getAttribute('aria-label')).toBe('Refresh auctions');
  });

  it('emits when clicked', () => {
    button.click();

    expect(refreshes).toBe(1);
  });

  it('ignores clicks while refreshing', () => {
    fixture.componentRef.setInput('refreshing', true);
    fixture.detectChanges();

    button.click();

    expect(button.disabled).toBe(true);
    expect(refreshes).toBe(0);
  });
});
