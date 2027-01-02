import { isPlatformBrowser } from '@angular/common';
import {
  AfterViewChecked,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  afterNextRender,
  afterRenderEffect,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SITE, whatsappHref } from '../../core/data/site-config';
import { SERVICES } from '../../core/data/site-content';
import { AnalyticsService } from '../../core/services/analytics.service';
import { EnquiryPayload, EnquiryService } from '../../core/services/enquiry.service';

type ChatRole = 'assistant' | 'user';

type ChatMessage = {
  id: number;
  role: ChatRole;
  text: string;
  href?: string;
  hrefLabel?: string;
};

type ChatStep =
  | 'service'
  | 'name'
  | 'email'
  | 'company'
  | 'phone'
  | 'description'
  | 'websiteType'
  | 'confirm'
  | 'sending'
  | 'done'
  | 'error';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

@Component({
  selector: 'app-enquiry-chat',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './enquiry-chat.html',
  styleUrl: './enquiry-chat.scss',
})
export class EnquiryChat implements AfterViewChecked, OnDestroy {
  @Input() compact = false;

  private readonly enquiry = inject(EnquiryService);
  private readonly analytics = inject(AnalyticsService);
  private readonly platformId = inject(PLATFORM_ID);
  private nextId = 1;
  private timers: ReturnType<typeof setTimeout>[] = [];
  private shouldFocus = false;
  private viewportBound = false;
  private lastViewportHeight = 0;
  private readonly syncViewport = () => this.applyViewport();

  @ViewChild('thread') private thread?: ElementRef<HTMLElement>;
  @ViewChild('composerInput') private composerInput?: ElementRef<HTMLInputElement | HTMLTextAreaElement>;

  readonly site = SITE;
  readonly whatsapp = whatsappHref(
    "Hello Ray's Digiverse, I just sent a website enquiry and would like to discuss January slots.",
  );
  readonly messages = signal<ChatMessage[]>([]);
  readonly step = signal<ChatStep>('service');
  readonly typing = signal(false);
  readonly draft = signal('');
  readonly hint = signal('');

  readonly answers: EnquiryPayload = {
    fullName: '',
    email: '',
    company: '',
    phone: '',
    service: '',
    budget: '',
    websiteType: '',
    description: '',
  };

  readonly serviceChips = [...SERVICES.map((item) => item.title), 'Not sure yet'];
  readonly websiteTypeChips = [
    'Static website',
    'Ecommerce store',
    'Marketing or campaign site',
    'Business website',
    'Web application',
  ];

  constructor() {
    this.push('assistant', "Hello — I'm the Ray's Digiverse assistant. What are you looking to build?");
    afterNextRender(() => this.bindViewport());
    afterRenderEffect(() => {
      this.messages();
      this.typing();
      this.step();
      this.hint();
      this.scrollToLatest();
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldFocus && this.composerInput) {
      this.composerInput.nativeElement.focus();
      this.shouldFocus = false;
      this.revealComposer();
    }
  }

  onComposerFocus(): void {
    this.revealComposer();
  }

  private scrollToLatest(): void {
    const thread = this.thread?.nativeElement;
    if (!thread || !isPlatformBrowser(this.platformId)) {
      return;
    }
    const pin = () => {
      thread.scrollTop = thread.scrollHeight;
    };
    pin();
    requestAnimationFrame(() => {
      pin();
      requestAnimationFrame(pin);
    });
  }

  ngOnDestroy(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.unbindViewport();
  }

  private bindViewport(): void {
    if (!isPlatformBrowser(this.platformId) || this.viewportBound) {
      return;
    }
    this.viewportBound = true;
    window.visualViewport?.addEventListener('resize', this.syncViewport);
    window.visualViewport?.addEventListener('scroll', this.syncViewport);
    window.addEventListener('resize', this.syncViewport);
    this.applyViewport();
  }

  private unbindViewport(): void {
    if (!this.viewportBound || !isPlatformBrowser(this.platformId)) {
      return;
    }
    window.visualViewport?.removeEventListener('resize', this.syncViewport);
    window.visualViewport?.removeEventListener('scroll', this.syncViewport);
    window.removeEventListener('resize', this.syncViewport);
    this.viewportBound = false;
  }

  private applyViewport(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const viewport = window.visualViewport;
    const height = Math.round(viewport?.height ?? window.innerHeight);
    const offset = Math.round(viewport?.offsetTop ?? 0);
    const keyboard = Math.max(0, Math.round(window.innerHeight - height - offset));
    const root = document.documentElement;
    root.style.setProperty('--enquiry-vv-height', `${height}px`);
    root.style.setProperty('--enquiry-vv-offset', `${offset}px`);
    root.style.setProperty('--enquiry-keyboard', `${keyboard}px`);
    const shrunk = this.lastViewportHeight > 0 && height < this.lastViewportHeight - 60;
    this.lastViewportHeight = height;
    if (keyboard > 80 || shrunk) {
      this.revealComposer();
      this.scrollToLatest();
    }
  }

  private revealComposer(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const input = this.composerInput?.nativeElement;
    const target = input?.closest('.chat__footer') ?? input;
    target?.scrollIntoView({ block: 'end', inline: 'nearest' });
    const thread = this.thread?.nativeElement;
    thread?.scrollTo({ top: thread.scrollHeight });
  }

  focusStart(): void {
    this.shouldFocus = true;
    const chip = this.thread?.nativeElement.parentElement?.querySelector<HTMLButtonElement>('button.chip');
    chip?.focus();
  }

  chips(): string[] {
    switch (this.step()) {
      case 'service':
        return this.serviceChips;
      case 'company':
        return ['Skip for now'];
      case 'phone':
        return ['Skip for now'];
      case 'websiteType':
        return this.websiteTypeChips;
      case 'confirm':
        return ['Send enquiry', 'Start over'];
      case 'error':
        return ['Try again', 'Start over'];
      case 'done':
        return ['Start a new enquiry'];
      default:
        return [];
    }
  }

  showComposer(): boolean {
    return ['name', 'email', 'company', 'phone', 'description'].includes(this.step());
  }

  composerLabel(): string {
    switch (this.step()) {
      case 'name':
        return 'Your name';
      case 'email':
        return 'Business email';
      case 'company':
        return 'Company name, optional';
      case 'phone':
        return 'Phone or WhatsApp, optional';
      case 'description':
        return 'Project description';
      default:
        return 'Your reply';
    }
  }

  composerType(): string {
    if (this.step() === 'email') {
      return 'email';
    }
    if (this.step() === 'phone') {
      return 'tel';
    }
    return 'text';
  }

  composerAutocomplete(): string {
    switch (this.step()) {
      case 'name':
        return 'name';
      case 'email':
        return 'email';
      case 'company':
        return 'organization';
      case 'phone':
        return 'tel';
      default:
        return 'off';
    }
  }

  choose(chip: string): void {
    if (this.typing() || this.step() === 'sending') {
      return;
    }

    if (chip === 'Start over' || chip === 'Start a new enquiry') {
      this.reset();
      return;
    }

    if (chip === 'Send enquiry' || chip === 'Try again') {
      this.send();
      return;
    }

    this.answer(chip === 'Skip for now' ? '' : chip, chip === 'Skip for now' ? 'Skipped' : chip);
  }

  submitDraft(): void {
    if (!this.showComposer() || this.typing()) {
      return;
    }
    this.answer(this.draft().trim());
  }

  private answer(value: string, display = value): void {
    this.hint.set('');
    const step = this.step();

    if (step === 'name' && value.length < 2) {
      this.hint.set('Please share a name with at least 2 characters.');
      return;
    }
    if (step === 'email' && !EMAIL_PATTERN.test(value)) {
      this.hint.set('Please enter a valid business email.');
      return;
    }
    if (step === 'phone' && value && value.replace(/\D/g, '').length < 8) {
      this.hint.set('Please enter a phone number with at least 8 digits, or skip this step.');
      return;
    }
    if (step === 'description' && value.length < 20) {
      this.hint.set('A little more detail helps — at least 20 characters.');
      return;
    }
    if (step === 'company' && value.length === 1) {
      this.hint.set('Company name can be skipped, or entered in full.');
      return;
    }

    if (step === 'service') {
      this.answers.service = value;
    } else if (step === 'name') {
      this.answers.fullName = value;
    } else if (step === 'email') {
      this.answers.email = value;
    } else if (step === 'company') {
      this.answers.company = value;
    } else if (step === 'phone') {
      this.answers.phone = value;
    } else if (step === 'description') {
      this.answers.description = value;
    } else if (step === 'websiteType') {
      this.answers.websiteType = value;
    } else {
      return;
    }

    this.push('user', display || 'Skipped');
    this.draft.set('');
    this.advance(step);
  }

  private advance(from: ChatStep): void {
    const nextPrompt: Partial<Record<ChatStep, { step: ChatStep; text: string }>> = {
      service: {
        step: 'name',
        text: `Good choice. May I have your name?`,
      },
      name: {
        step: 'email',
        text: `Thanks, ${this.answers.fullName}. What business email should we reply to?`,
      },
      email: {
        step: 'company',
        text: 'Which company is this for? You can skip if you are still deciding the name.',
      },
      company: {
        step: 'phone',
        text: 'A phone or WhatsApp number helps for urgent follow-up. Optional.',
      },
      phone: {
        step: 'description',
        text: 'Tell me a little about the project — goals, users, or what success looks like.',
      },
      description: {
        step: 'websiteType',
        text: 'Which type of website or application should we plan for?',
      },
      websiteType: {
        step: 'confirm',
        text: this.summaryText(),
      },
    };

    const next = nextPrompt[from];
    if (!next) {
      return;
    }

    this.step.set('sending');
    this.replyLater(next.text, next.step);
  }

  private summaryText(): string {
    const company = this.answers.company || 'not specified';
    const phone = this.answers.phone || 'not specified';
    return `Here is what I have: ${this.answers.service}; ${this.answers.fullName}; ${this.answers.email}; company ${company}; phone ${phone}; website type ${this.answers.websiteType}. Shall I send this enquiry?`;
  }

  private send(): void {
    this.hint.set('');
    this.step.set('sending');
    this.typing.set(true);

    this.enquiry.submit(this.answers).subscribe({
      next: () => {
        this.typing.set(false);
        this.analytics.track('enquiry_submit', { status: 'success', channel: 'chat' });
        this.push(
          'assistant',
          `Thanks ${this.answers.fullName} — we received your enquiry about ${this.answers.service}. We typically respond within 24 hours.`,
        );
        this.push(
          'assistant',
          `WhatsApp us at ${SITE.phoneDisplay} for urgent January website slots.`,
          this.whatsapp,
          `WhatsApp ${SITE.phoneDisplay}`,
        );
        this.step.set('done');
      },
      error: (err: { error?: { message?: string } }) => {
        this.typing.set(false);
        this.analytics.track('enquiry_submit', { status: 'error', channel: 'chat' });
        this.push(
          'assistant',
          err.error?.message ??
            'We could not send your enquiry just now. You can try again, or WhatsApp us directly.',
        );
        this.step.set('error');
      },
    });
  }

  private reset(): void {
    this.answers.fullName = '';
    this.answers.email = '';
    this.answers.company = '';
    this.answers.phone = '';
    this.answers.service = '';
    this.answers.budget = '';
    this.answers.websiteType = '';
    this.answers.description = '';
    this.draft.set('');
    this.hint.set('');
    this.messages.set([]);
    this.nextId = 1;
    this.typing.set(false);
    this.step.set('service');
    this.push('assistant', "Hello — I'm the Ray's Digiverse assistant. What are you looking to build?");
  }

  private replyLater(text: string, next: ChatStep): void {
    this.typing.set(true);
    const delay = this.prefersReducedMotion() ? 0 : 420;
    this.timers.push(
      setTimeout(() => {
        this.typing.set(false);
        this.push('assistant', text);
        this.step.set(next);
        this.shouldFocus = this.showComposer();
      }, delay),
    );
  }

  private push(role: ChatRole, text: string, href?: string, hrefLabel?: string): void {
    this.messages.update((items) => [...items, { id: this.nextId++, role, text, href, hrefLabel }]);
  }

  private prefersReducedMotion(): boolean {
    if (!isPlatformBrowser(this.platformId)) {
      return true;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
}
