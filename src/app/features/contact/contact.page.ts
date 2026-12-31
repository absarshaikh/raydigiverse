import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SITE, whatsappHref } from '../../core/data/site-config';
import { PAGE_SEO } from '../../core/data/seo-pages';
import { BUDGETS, SERVICES } from '../../core/data/site-content';
import { AnalyticsService } from '../../core/services/analytics.service';
import { EnquiryService } from '../../core/services/enquiry.service';
import { SeoService } from '../../core/services/seo.service';
import { PageHero } from '../../shared/components/page-hero/page-hero';
import { EnquiryChat } from './enquiry-chat';

@Component({
  selector: 'app-contact-page',
  standalone: true,
  imports: [ReactiveFormsModule, PageHero, EnquiryChat],
  templateUrl: './contact.page.html',
  styleUrl: './contact.page.scss',
})
export class ContactPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly seo = inject(SeoService);
  private readonly enquiry = inject(EnquiryService);
  private readonly analytics = inject(AnalyticsService);

  readonly site = SITE;
  readonly services = SERVICES;
  readonly budgets = BUDGETS;
  readonly whatsapp = whatsappHref();
  readonly submitting = signal(false);
  readonly success = signal('');
  readonly error = signal('');

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    company: [''],
    phone: [''],
    service: ['', Validators.required],
    budget: ['', Validators.required],
    description: ['', [Validators.required, Validators.minLength(20)]],
  });

  ngOnInit(): void {
    this.seo.apply(PAGE_SEO.contact);
  }

  submit(): void {
    this.success.set('');
    this.error.set('');

    const company = this.form.controls.company.value.trim();
    const phone = this.form.controls.phone.value.trim();
    if (company.length === 1) {
      this.form.controls.company.setErrors({ short: true });
    }
    if (phone && phone.replace(/\D/g, '').length < 8) {
      this.form.controls.phone.setErrors({ short: true });
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.enquiry.submit(this.form.getRawValue()).subscribe({
      next: (response) => {
        this.submitting.set(false);
        this.success.set(response.message);
        this.analytics.track('enquiry_submit', { status: 'success' });
        this.form.reset();
      },
      error: (err: { error?: { message?: string } }) => {
        this.submitting.set(false);
        this.error.set(
          err.error?.message ??
            'We could not send your enquiry just now. Please try WhatsApp or try again shortly.',
        );
        this.analytics.track('enquiry_submit', { status: 'error' });
      },
    });
  }
}
