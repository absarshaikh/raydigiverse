import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { whatsappHref } from '../../core/data/site-config';
import { EnquiryChat } from '../../features/contact/enquiry-chat';

@Component({
  selector: 'app-enquiry-fab',
  standalone: true,
  imports: [EnquiryChat],
  templateUrl: './enquiry-fab.html',
  styleUrl: './enquiry-fab.scss',
})
export class EnquiryFab {
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private pressTimer: ReturnType<typeof setTimeout> | null = null;
  private longPressed = false;

  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  @ViewChild('fabButton') private fabButton?: ElementRef<HTMLButtonElement>;
  @ViewChild(EnquiryChat) private chat?: EnquiryChat;

  readonly open = signal(false);
  readonly onContact = signal(this.router.url.split('?')[0] === '/contact');
  readonly whatsapp = whatsappHref();

  constructor() {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      this.onContact.set(this.router.url.split('?')[0].split('#')[0] === '/contact');
      if (this.onContact()) {
        this.close();
      }
    });
  }

  toggle(): void {
    if (this.longPressed) {
      this.longPressed = false;
      return;
    }
    if (this.onContact()) {
      this.focusContactChat();
      return;
    }
    if (this.open()) {
      this.close();
      return;
    }
    this.openPanel();
  }

  openPanel(): void {
    this.open.set(true);
    this.setPageLock(true);
    setTimeout(() => {
      this.panel?.nativeElement.focus();
      this.chat?.focusStart();
    });
  }

  close(): void {
    if (!this.open()) {
      return;
    }
    this.open.set(false);
    this.setPageLock(false);
    setTimeout(() => this.fabButton?.nativeElement.focus());
  }

  onPressStart(): void {
    this.longPressed = false;
    this.clearPress();
    this.pressTimer = setTimeout(() => {
      this.longPressed = true;
      if (isPlatformBrowser(this.platformId)) {
        window.open(this.whatsapp, '_blank', 'noopener,noreferrer');
      }
    }, 650);
  }

  onPressEnd(): void {
    this.clearPress();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }

  private focusContactChat(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const target = document.getElementById('chat');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const chip = target?.querySelector<HTMLButtonElement>('button.chip');
    chip?.focus();
  }

  private clearPress(): void {
    if (this.pressTimer) {
      clearTimeout(this.pressTimer);
      this.pressTimer = null;
    }
  }

  private setPageLock(locked: boolean): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    document.body.style.overflow = locked ? 'hidden' : '';
  }
}
