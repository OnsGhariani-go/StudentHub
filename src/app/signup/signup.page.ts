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
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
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
export class SignupPage {
  private userService = inject(UserService);
  private toastCtrl = inject(ToastController);
  private router = inject(Router);

  user = {
    lastName: '',
    firstName: '',
    birthDate: '',
    studies: '',
    phone: '',
    address: '',
    email: '',
    password: '',
    confirm: '',
  };

  async signup() {
    const {
      lastName,
      firstName,
      birthDate,
      studies,
      phone,
      address,
      email,
      password,
      confirm,
    } = this.user;

    if (!lastName.trim() || !firstName.trim() || !birthDate || !studies.trim() || !email.trim() || !password) {
      return this.showToast('Veuillez remplir tous les champs obligatoires', 'warning');
    }

    if (password !== confirm) {
      return this.showToast('Les mots de passe ne correspondent pas', 'danger');
    }

    try {
      await this.userService.addUser({
        lastName: lastName.trim(),
        firstName: firstName.trim(),
        birthDate,
        studies: studies.trim(),
        phone: phone.trim(),
        address: address.trim(),
        email: email.trim().toLowerCase(),
        password,
        createdAt: new Date().toISOString(),
      });

      await this.showToast('Compte créé avec succès !', 'success');
      this.user = {
        lastName: '',
        firstName: '',
        birthDate: '',
        studies: '',
        phone: '',
        address: '',
        email: '',
        password: '',
        confirm: '',
      };
      this.router.navigate(['/login']);
    } catch {
      this.showToast('Cet email est déjà utilisé', 'danger');
    }
  }

  private async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      color,
      duration: 2000,
      position: 'top',
    });
    await toast.present();
  }
}