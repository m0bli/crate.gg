import { Component, inject } from '@angular/core';
import { AsyncPipe, DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DemoEconomyService } from '../../services/demo-economy';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [AsyncPipe, DatePipe, DecimalPipe, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class ProfileComponent {
  readonly username = 'Guest player';
  private readonly economy = inject(DemoEconomyService);
  readonly balance$ = this.economy.balance$;
  readonly inventory$ = this.economy.inventory$;
  readonly history$ = this.economy.history$;
}
