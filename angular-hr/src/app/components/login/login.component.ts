import { Input, Component, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormControl, Validators} from '@angular/forms';
import { AuthenticationService, TokenPayload } from '../../services/authentication/authentication.service';
import { Router } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  standalone:true,
  imports: [
    CommonModule,
    FormsModule, ReactiveFormsModule, 
    MatFormFieldModule,
    MatInputModule,
    MatCardModule
   ],
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
  providers: [
    AuthenticationService
  ],
})

export class LoginComponent {
  @Input() error: string | null = null;
  @Output() submitEM = new EventEmitter();

  credentials: TokenPayload = {
    _id: '',
    fullName: '',
    userName: '',
    email: '',
    password: ''
  };

  constructor(private auth: AuthenticationService, private router: Router) {}

  form: FormGroup = new FormGroup({
    email: new FormControl('', [
      Validators.required,
      Validators.pattern('[^ @]*@[^ @]*')
    ]),
    password: new FormControl('', Validators.required)
  });

  submit() {
    if (this.form.valid) {
    this.auth.login(this.credentials).subscribe(
      () => {
        this.router.navigate(['/employee-list']);
      },
      err => {
        console.error(err);
      }
    );
    
      this.submitEM.emit(this.form.value);
    }
  }

  onClickRegister() {
    this.router.navigate(['/register']);
  }

}
