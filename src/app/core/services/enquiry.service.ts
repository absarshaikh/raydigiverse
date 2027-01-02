import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export type EnquiryPayload = {
  fullName: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  budget: string;
  websiteType?: string;
  description: string;
};

export type EnquiryResponse = {
  ok: boolean;
  message: string;
};

@Injectable({ providedIn: 'root' })
export class EnquiryService {
  private readonly http = inject(HttpClient);

  submit(payload: EnquiryPayload): Observable<EnquiryResponse> {
    return this.http.post<EnquiryResponse>('/api/enquiry', payload);
  }
}
