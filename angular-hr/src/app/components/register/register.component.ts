import { Input, Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthenticationService, TokenPayload } from '../../services/authentication/authentication.service';
import { AuthGuardService } from '../../services/authentication/auth-guard.service';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

@Component({
  standalone:true,
  imports: [
    CommonModule,
    FormsModule, 
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCardModule
   ],
    selector: 'app-register',
    templateUrl: './register.component.html',
    styleUrls: ['./register.component.css'],
    providers: [
      AuthGuardService
    ]
})export class RegisterComponent {

  constructor(private auth: AuthenticationService, private router: Router) {}

  credentials: TokenPayload = {
    _id: '',
    userName: '',
    fullName: '',
    email: '',
    password: ''
  };

  form: FormGroup = new FormGroup({
    username: new FormControl('', Validators.required),
    fullname: new FormControl('', Validators.required),
    emailid: new FormControl('', [
      Validators.required,
      Validators.pattern('[^ @]*@[^ @]*')
  ]),
    password: new FormControl('', [
      Validators.minLength(8),
      Validators.required
  ]),
    repassword: new FormControl('', [
      Validators.minLength(8),
      Validators.required
  ])
  });

  @Input() error: string | null = null;

  @Output() submitEM = new EventEmitter();

  submit() {
    if (this.form.valid) {
      this.submitEM.emit(this.form.value);
      console.log(this.form.value);

      // Go to TODO page
      this.auth.register(this.credentials).subscribe(
        () => {
          this.router.navigate(['/employee-list']);        },
        err => {
          console.error(err);
        }
      );
    }
  }

  onClickHaveAccount() {
    console.log('Back to login clicked');
    this.router.navigate(['/login']);
  }

}
