import { Component, inject } from '@angular/core';
import { AsyncPipe, DecimalPipe } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { DemoEconomyService } from './services/demo-economy';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, DecimalPipe, RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class AppComponent {
  private readonly economy = inject(DemoEconomyService);
  readonly balance$ = this.economy.balance$;
  balanceAmount = '100';

  onBalanceAmount(value: string): void { this.balanceAmount = value; }
  addDemoBalance(): void {
    if (this.economy.addDemoBalance(Number(this.balanceAmount))) this.balanceAmount = '100';
  }
}
