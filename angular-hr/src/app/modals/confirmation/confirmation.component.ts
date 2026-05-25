import {Component, Inject, OnInit} from '@angular/core';
import {MAT_DIALOG_DATA, MatDialogRef} from "@angular/material/dialog";
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-confirmation',
  templateUrl: './confirmation.component.html',
  styleUrls: ['./confirmation.component.css'],
  standalone:true,
  imports: [
    MatIconModule
   ]
})
export class ConfirmationComponent implements OnInit {

  constructor(
      @Inject(MAT_DIALOG_DATA) public data: any,
      private dialogRef: MatDialogRef<ConfirmationComponent>
  ) { }

  ngOnInit(): void {}

  close(): void {
    this.dialogRef.close(false);
  }

}
