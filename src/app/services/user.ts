import { Injectable, inject, signal } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

export interface User {
  lastName: string;
  firstName: string;
  birthDate: string;
  studies: string;
  phone: string;
  address: string;
  email: string;
  password: string;
  createdAt: string;
  avatarUrl?: string;
}

export interface EditableProfileFields {
  phone: string;
  email: string;
  address: string;
  avatarUrl?: string;
}

const USERS_KEY = 'users';
const CURRENT_USER_KEY = 'currentUser';

@Injectable({ providedIn: 'root' })
export class UserService {
  private storage = inject(Storage);
  private ready?: Promise<Storage>;

  currentUser = signal<User | null>(null);

  constructor() {
    this.restoreSession();
  }

  private db(): Promise<Storage> {
    if (!this.ready) {
      this.ready = this.storage.create();
    }
    return this.ready;
  }

  async restoreSession(): Promise<User | null> {
    const db = await this.db();
    const savedUser = (await db.get(CURRENT_USER_KEY)) as User | null;
    this.currentUser.set(savedUser ?? null);
    return savedUser ?? null;
  }

  async getAllUsers(): Promise<User[]> {
    const db = await this.db();
    return ((await db.get(USERS_KEY)) as User[] | null) ?? [];
  }

  async addUser(user: User): Promise<void> {
    const users = await this.getAllUsers();
    const normalizedEmail = user.email.trim().toLowerCase();

    if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new Error('EMAIL_EXISTS');
    }

    users.push({
      ...user,
      email: normalizedEmail,
    });

    const db = await this.db();
    await db.set(USERS_KEY, users);
  }

  async getUser(email: string): Promise<User | undefined> {
    const users = await this.getAllUsers();
    const target = email.trim().toLowerCase();
    return users.find((u) => u.email.toLowerCase() === target);
  }

  async login(email: string, password: string): Promise<boolean> {
    const user = await this.getUser(email);
    if (user && user.password === password) {
      this.currentUser.set(user);
      const db = await this.db();
      await db.set(CURRENT_USER_KEY, user);
      return true;
    }
    return false;
  }

  async updateProfile(currentEmail: string, updates: EditableProfileFields): Promise<User> {
    const users = await this.getAllUsers();
    const currentKey = currentEmail.trim().toLowerCase();
    const nextEmail = updates.email.trim().toLowerCase();

    const idx = users.findIndex((u) => u.email.toLowerCase() === currentKey);
    if (idx === -1) {
      throw new Error('USER_NOT_FOUND');
    }

    const emailTaken = users.some(
      (u, index) => index !== idx && u.email.toLowerCase() === nextEmail
    );
    if (emailTaken) {
      throw new Error('EMAIL_EXISTS');
    }

    const existing = users[idx];
    const updatedUser: User = {
      ...existing,
      // Champs fixes préservés :
      lastName: existing.lastName,
      firstName: existing.firstName,
      birthDate: existing.birthDate,
      studies: existing.studies,
      createdAt: existing.createdAt,
      // Champs modifiables :
      phone: updates.phone.trim(),
      email: nextEmail,
      address: updates.address.trim(),
      avatarUrl: updates.avatarUrl,
    };

    users[idx] = updatedUser;
    const db = await this.db();
    await db.set(USERS_KEY, users);

    if (this.currentUser()?.email.toLowerCase() === currentKey) {
      this.currentUser.set(updatedUser);
      await db.set(CURRENT_USER_KEY, updatedUser);
    }

    return updatedUser;
  }

  async logout(): Promise<void> {
    this.currentUser.set(null);
    const db = await this.db();
    await db.remove(CURRENT_USER_KEY);
  }
}