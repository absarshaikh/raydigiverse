import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NAV, SITE, whatsappHref } from '../../core/data/site-config';
import { SERVICES } from '../../core/data/site-content';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  readonly nav = NAV;
  readonly services = SERVICES;
  readonly site = SITE;
  readonly year = new Date().getFullYear();
  readonly whatsapp = whatsappHref();
}
