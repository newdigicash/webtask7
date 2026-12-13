import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FacturasComponent } from './components/facturas/facturas.component';

@Component({
  imports: [RouterOutlet, FacturasComponent],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('factura');
}
