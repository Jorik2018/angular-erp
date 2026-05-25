import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import {
  AuthenticationService,
} from "./services/authentication/authentication.service";
import { MatSnackBar } from "@angular/material/snack-bar";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    MatIconModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
  providers: [
    AuthenticationService
  ],
})
export class AppComponent {
  constructor(
    private auth: AuthenticationService,
    public router: Router,
    private _snackBar: MatSnackBar
  ) {}
  title = "Todo";

  clickedLogout() {
    this._snackBar.open("Logging out", "Done", {
      duration: 1000,
      horizontalPosition: "center",
      verticalPosition: "bottom"
    });

    this.auth.logout();
  }
}
