import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { MOCK_SEARCH_LOCATIONS } from '../search.mock';
import { LocationResults } from './location-results';

const seattle = MOCK_SEARCH_LOCATIONS.seattle;

describe('LocationResults', () => {
  it('leaves the result area empty when there are no cities', () => {
    const fixture = TestBed.createComponent(LocationResults);
    fixture.componentRef.setInput('locations', []);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('ul')).toBeNull();
  });

  it('renders the city and country when the region is missing', () => {
    const fixture = TestBed.createComponent(LocationResults);
    fixture.componentRef.setInput('locations', [{ ...seattle, admin1: undefined }]);
    fixture.detectChanges();

    const card = fixture.nativeElement.querySelector('li') as HTMLLIElement;
    expect(card.querySelector('.city')?.textContent).toBe('Seattle');
    expect(card.querySelector('p:nth-child(2)')?.textContent?.trim()).toBe('United States');
    expect(card.querySelector('button')?.disabled).toBe(true);
  });

  it('emits the selected city when the parent enables Save', () => {
    const fixture = TestBed.createComponent(LocationResults);
    const onSave = vi.fn();
    fixture.componentInstance.saveLocation.subscribe(onSave);
    fixture.componentRef.setInput('locations', [seattle]);
    fixture.componentRef.setInput('canSave', true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBe('Save Seattle, Washington, United States');
    button.click();
    expect(onSave).toHaveBeenCalledWith(seattle);
  });
});
