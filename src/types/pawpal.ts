export type Species = 'Kucing' | 'Anjing' | 'Kelinci' | 'Hamster' | 'Burung';
export type AgeCategory = 'Bayi' | 'Muda' | 'Dewasa';
export type Gender = 'Jantan' | 'Betina';
export type AnimalStatus = 'available' | 'in_process' | 'adopted';
export type RequestStatus = 'pending' | 'under_review' | 'approved' | 'rejected' | 'completed';

export type PageRoute =
  | 'home'
  | 'adopt'
  | 'detail'
  | 'how-to-adopt'
  | 'adoption-form'
  | 'my-adoption'
  | 'about'
  | 'contact'
  | 'login'
  | 'admin';

export interface Shelter {
  id: string;
  name: string;
  city: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  hours: string;
  createdAt?: unknown;
}

export interface Animal {
  id: string;
  name: string;
  species: Species;
  breed: string;
  ageMonths: number;
  ageLabel: string;
  ageCategory: AgeCategory;
  gender: Gender;
  shelterId: string;
  shelterName: string;
  city: string;
  address: string;
  lat: number;
  lng: number;
  status: AnimalStatus;
  healthStatus: string;
  vaccinationHistory: string;
  temperament: string;
  description: string;
  imageUrl: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdoptionRequest {
  id: string;
  userId: string;
  animalId: string;
  animalName: string;
  animalSpecies: Species;
  animalImageUrl: string;
  shelterName: string;
  shelterCity: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  occupation: string;
  petExperience: string;
  reason: string;
  housingCondition: string;
  commitmentAgreed: boolean;
  status: RequestStatus;
  adminNotes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdoptionHistory {
  id: string;
  animalId: string;
  animalName: string;
  animalSpecies: Species;
  animalBreed: string;
  animalImageUrl: string;
  adopterFirstName: string;
  city: string;
  story: string;
  adoptedDateLabel: string;
  createdAt?: unknown;
}

export interface WishlistItem {
  userId: string;
  animalId: string;
  animalName: string;
  species: Species;
  imageUrl: string;
  shelterCity: string;
  createdAt?: unknown;
}

export interface UserNotification {
  id: string;
  userId: string;
  requestId: string;
  animalId: string;
  animalName: string;
  status: RequestStatus;
  title: string;
  message: string;
  read: boolean;
  createdAt?: unknown;
}

export interface UserPublicProfile {
  uid: string;
  displayName: string;
  photoUrl?: string;
  role: 'user' | 'admin';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfo {
  uid: string;
  email: string;
  phone?: string;
  address?: string;
  occupation?: string;
  updatedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  userId: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt?: unknown;
}

export interface UserLocation {
  label: string;
  lat: number;
  lng: number;
  source: 'gps' | 'city';
}
