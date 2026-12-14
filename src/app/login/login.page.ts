import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonBackButton,
  IonInput,
  IonButton,
  ToastController,
} from '@ionic/angular';
import { UserService } from '../services/user';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [
    FormsModule,
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonBackButton,
    IonInput,
    IonButton,
  ],
})
export class LoginPage {
  private userService = inject(UserService);
  private toastCtrl = inject(ToastController);
  private router = inject(Router);

  email = '';
  password = '';

  async login() {
    const ok = await this.userService.login(this.email, this.password);
    if (ok) {
      this.email = '';
      this.password = '';
      this.router.navigate(['/dashboard']);
    } else {
      const toast = await this.toastCtrl.create({
        message: 'Email ou mot de passe incorrect',
        color: 'danger',
        duration: 2000,
        position: 'top',
      });
      await toast.present();
    }
  }
}