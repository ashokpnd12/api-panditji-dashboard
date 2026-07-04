import { TestBed } from '@angular/core/testing';
import { HttpRequest } from '@angular/common/http';
import { of } from 'rxjs';

import { authInterceptor } from './auth-interceptor';
import { Panditji } from '../core/services/panditji';

describe('authInterceptor', () => {
  let interceptor: authInterceptor;
  let panditjiService: jasmine.SpyObj<Panditji>;

  beforeEach(() => {
    panditjiService = jasmine.createSpyObj<Panditji>('Panditji', ['getToken', 'logout']);

    TestBed.configureTestingModule({
      providers: [
        authInterceptor,
        { provide: Panditji, useValue: panditjiService }
      ]
    });

    interceptor = TestBed.inject(authInterceptor);
  });

  it('should be created', () => {
    expect(interceptor).toBeTruthy();
  });

  it('should add the Authorization header when a token exists', () => {
    panditjiService.getToken.and.returnValue('test-token');

    const request = new HttpRequest('GET', '/data');
    const next = jasmine.createSpyObj('HttpHandler', ['handle']);
    next.handle.and.returnValue(of({} as any));

    interceptor.intercept(request, next);

    expect(next.handle).toHaveBeenCalled();
    const outgoingRequest = next.handle.calls.most().args[0] as HttpRequest<unknown>;
    expect(outgoingRequest.headers.get('Authorization')).toBe('Bearer test-token');
  });
});
