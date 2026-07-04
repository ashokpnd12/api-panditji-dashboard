import { TestBed } from '@angular/core/testing';

import { Panditji } from './panditji';

describe('Panditji', () => {
  let service: Panditji;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Panditji);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
