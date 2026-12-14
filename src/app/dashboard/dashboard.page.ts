import { Component, ElementRef, ViewChild, effect, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonAvatar,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  ToastController,
} from '@ionic/angular';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { addIcons } from 'ionicons';
import {
  logOutOutline,
  personOutline,
  imageOutline,
  cameraOutline,
  lockClosedOutline,
  calendarOutline,
  schoolOutline,
  saveOutline,
} from 'ionicons/icons';
import { UserService } from '../services/user';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonAvatar,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonList,
    IonItem,
    IonLabel,
    IonInput,
  ],
})
export class DashboardPage {
  private userService = inject(UserService);
  private router = inject(Router);
  private toastCtrl = inject(ToastController);

  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  currentUser = this.userService.currentUser;

  draftPhone = '';
  draftEmail = '';
  draftAddress = '';
  draftAvatar?: string;

  constructor() {
    addIcons({
      logOutOutline,
      personOutline,
      imageOutline,
      cameraOutline,
      lockClosedOutline,
      calendarOutline,
      schoolOutline,
      saveOutline,
    });

    effect(() => {
      const user = this.currentUser();
      if (user) {
        this.draftPhone = user.phone ?? '';
        this.draftEmail = user.email;
        this.draftAddress = user.address ?? '';
        this.draftAvatar = user.avatarUrl;
      }
    });
  }

  async pickPhoto(sourceType: 'gallery' | 'camera') {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: sourceType === 'camera' ? CameraSource.Camera : CameraSource.Photos,
      });

      if (photo.dataUrl) {
        this.draftAvatar = photo.dataUrl;
      }
    } catch {
      this.fileInput?.nativeElement.click();
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.draftAvatar = reader.result;
      }
    };
    reader.readAsDataURL(file);
  }

  async saveChanges() {
    const user = this.currentUser();
    if (!user) return;

    if (!this.draftEmail.trim()) {
      await this.presentToast("L'e-mail ne peut pas être vide.", 'warning');
      return;
    }

    try {
      await this.userService.updateProfile(user.email, {
        phone: this.draftPhone,
        email: this.draftEmail,
        address: this.draftAddress,
        avatarUrl: this.draftAvatar,
      });
      await this.presentToast('Modifications enregistrées.', 'success');
    } catch (err: unknown) {
      if (err instanceof Error && err.message === 'EMAIL_EXISTS') {
        await this.presentToast('Cet e-mail est déjà utilisé.', 'danger');
      } else {
        await this.presentToast('Erreur lors de la mise à jour.', 'danger');
      }
    }
  }

  async logout() {
    await this.userService.logout();
    this.router.navigate(['/home']);
  }

  private async presentToast(message: string, color: 'success' | 'warning' | 'danger') {
    const toast = await this.toastCtrl.create({
      message,
      color,
      duration: 2000,
      position: 'top',
    });
    await toast.present();
  }
}