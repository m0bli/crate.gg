import { Component } from '@angular/core';

interface FeaturedCase {
  name: string;
  price: string;
  image: string;
  tag: string;
  tone: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  readonly cases: FeaturedCase[] = [
    { name: 'Neon Dreams', price: '2.49', image: 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/images/cases/Revolution.png', tag: 'POPULAR', tone: 'violet' },
    { name: 'Prisma Rush', price: '4.99', image: 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/images/cases/Prisma%202%20Case.png', tag: 'HOT DROP', tone: 'blue' },
    { name: 'Spectrum', price: '7.50', image: 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/images/cases/Spectrum%202%20Case.png', tag: 'NEW', tone: 'pink' },
    { name: 'Clutch Mode', price: '1.99', image: 'https://raw.githubusercontent.com/ByMykel/CSGO-API/main/public/images/cases/Clutch%20Case.png', tag: 'BUDGET', tone: 'green' }
  ];

  readonly activity = [
    { user: 'pixelhunter', item: 'AWP | Neo-Noir', value: '$42.80', rarity: 'pink', initials: 'P' },
    { user: 'm4ster', item: 'AK-47 | Neon Rider', value: '$68.15', rarity: 'red', initials: 'M' },
    { user: 'cloudnine', item: 'USP-S | Cortex', value: '$12.40', rarity: 'pink', initials: 'C' }
  ];
}