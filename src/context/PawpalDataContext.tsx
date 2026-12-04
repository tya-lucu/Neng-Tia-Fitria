import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { INITIAL_ANIMALS, INITIAL_HISTORY, INITIAL_SHELTERS } from '../data/seedData';
import { OperationType, db, handleFirestoreError } from '../lib/firebase';
import {
  AdoptionHistory,
  AdoptionRequest,
  Animal,
  AnimalStatus,
  ContactMessage,
  RequestStatus,
  Shelter,
  UserNotification,
  UserPublicProfile,
  WishlistItem,
} from '../types/pawpal';
import { clampString, getEntityMaxLength, sanitizeId } from '../utils/validation';
import { useAuth } from './AuthContext';

interface AdoptionFormInput {
  animal: Animal;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  occupation: string;
  petExperience: string;
  reason: string;
  housingCondition: string;
  commitmentAgreed: boolean;
}

interface PawpalDataContextValue {
  shelters: Shelter[];
  animals: Animal[];
  adoptionHistory: AdoptionHistory[];
  myRequests: AdoptionRequest[];
  allRequests: AdoptionRequest[];
  wishlist: WishlistItem[];
  notifications: UserNotification[];
  allUsers: UserPublicProfile[];
  contactMessages: ContactMessage[];
  loadingCatalog: boolean;
  isPreviewCatalog: boolean;
  toggleWishlist: (animal: Animal) => Promise<boolean>;
  submitAdoptionRequest: (input: AdoptionFormInput) => Promise<string>;
  updatePendingRequest: (
    requestId: string,
    updates: {
      phone: string;
      address: string;
      occupation: string;
      petExperience: string;
      reason: string;
      housingCondition: string;
    },
  ) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  submitContactMessage: (input: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) => Promise<void>;
  adminSaveAnimal: (animal: Omit<Animal, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  adminDeleteAnimal: (animalId: string) => Promise<void>;
  adminSaveShelter: (shelter: Omit<Shelter, 'createdAt'>, isNew: boolean) => Promise<void>;
  adminUpdateRequestStatus: (
    request: AdoptionRequest,
    newStatus: RequestStatus,
    adminNotes: string,
  ) => Promise<void>;
  adminResolveContactMessage: (messageId: string) => Promise<void>;
  seedInitialData: () => Promise<void>;
}

const PawpalDataContext = createContext<PawpalDataContextValue | null>(null);

export const PawpalDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, authReady } = useAuth();
  const [firestoreShelters, setFirestoreShelters] = useState<Shelter[]>([]);
  const [firestoreAnimals, setFirestoreAnimals] = useState<Animal[]>([]);
  const [firestoreHistory, setFirestoreHistory] = useState<AdoptionHistory[]>([]);
  const [myRequests, setMyRequests] = useState<AdoptionRequest[]>([]);
  const [allRequests, setAllRequests] = useState<AdoptionRequest[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [allUsers, setAllUsers] = useState<UserPublicProfile[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const seededOnceRef = useRef(false);

  // Public Catalog Listeners (Shelters, Animals, Adoption History)
  useEffect(() => {
    const unsubShelters = onSnapshot(
      collection(db, 'shelters'),
      (snap) => {
        setFirestoreShelters(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Shelter)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'shelters'),
    );

    const unsubAnimals = onSnapshot(
      query(collection(db, 'animals'), orderBy('createdAt', 'desc')),
      (snap) => {
        setFirestoreAnimals(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Animal)));
        setLoadingCatalog(false);
      },
      (err) => {
        setLoadingCatalog(false);
        handleFirestoreError(err, OperationType.LIST, 'animals');
      },
    );

    const unsubHistory = onSnapshot(
      query(collection(db, 'adoption_history'), orderBy('createdAt', 'desc')),
      (snap) => {
        setFirestoreHistory(snap.docs.map((d) => ({ id: d.id, ...d.data() } as AdoptionHistory)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'adoption_history'),
    );

    return () => {
      unsubShelters();
      unsubAnimals();
      unsubHistory();
    };
  }, []);

  const seedInitialData = useCallback(async () => {
    if (!isAdmin) return;

    const [existingShelters, existingAnimals, existingHistory] = await Promise.all([
      getDocs(collection(db, 'shelters')),
      getDocs(collection(db, 'animals')),
      getDocs(collection(db, 'adoption_history')),
    ]);

    const existingShelterIds = new Set(existingShelters.docs.map((d) => d.id));
    const existingAnimalIds = new Set(existingAnimals.docs.map((d) => d.id));
    const existingHistoryIds = new Set(existingHistory.docs.map((d) => d.id));

    const missingShelters = INITIAL_SHELTERS.filter((s) => !existingShelterIds.has(s.id));
    if (missingShelters.length > 0) {
      const batchShelters = writeBatch(db);
      for (const s of missingShelters) {
        batchShelters.set(doc(db, 'shelters', s.id), {
          ...s,
          createdAt: serverTimestamp(),
        });
      }
      try {
        await batchShelters.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'shelters');
      }
    }

    const missingAnimals = INITIAL_ANIMALS.filter((a) => !existingAnimalIds.has(a.id));
    const missingHistory = INITIAL_HISTORY.filter((h) => !existingHistoryIds.has(h.id));

    if (missingAnimals.length > 0 || missingHistory.length > 0) {
      const batchCatalog = writeBatch(db);
      for (const a of missingAnimals) {
        batchCatalog.set(doc(db, 'animals', a.id), {
          ...a,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const h of missingHistory) {
        const { id: histId, ...historyData } = h;
        batchCatalog.set(doc(db, 'adoption_history', histId), {
          ...historyData,
          createdAt: serverTimestamp(),
        });
      }
      try {
        await batchCatalog.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'animals');
      }
    }
  }, [isAdmin]);

  // Auto-seed once when Admin signs in and Firestore catalog is empty
  useEffect(() => {
    if (!authReady || !isAdmin || loadingCatalog || seededOnceRef.current) return;
    if (firestoreAnimals.length === 0 || firestoreShelters.length === 0) {
      seededOnceRef.current = true;
      void seedInitialData();
    }
  }, [authReady, isAdmin, loadingCatalog, firestoreAnimals.length, firestoreShelters.length, seedInitialData]);

  // Authenticated User Listeners
  useEffect(() => {
    if (!authReady || !user) {
      setMyRequests([]);
      setWishlist([]);
      setNotifications([]);
      return;
    }

    const reqQuery = query(
      collection(db, 'adoption_requests'),
      where('userId', '==', user.uid),
    );
    const unsubMyReq = onSnapshot(
      reqQuery,
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() } as AdoptionRequest));
        list.sort((a, b) => {
          const tA = (a.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          const tB = (b.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? 0;
          return tB - tA;
        });
        setMyRequests(list);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'adoption_requests'),
    );

    const wishPath = `users/${user.uid}/wishlist`;
    const unsubWish = onSnapshot(
      collection(db, 'users', user.uid, 'wishlist'),
      (snap) => {
        setWishlist(snap.docs.map((d) => d.data() as WishlistItem));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, wishPath),
    );

    const notifPath = `users/${user.uid}/notifications`;
    const unsubNotif = onSnapshot(
      query(collection(db, 'users', user.uid, 'notifications'), orderBy('createdAt', 'desc')),
      (snap) => {
        setNotifications(
          snap.docs.map((d) => ({ id: d.id, ...d.data() } as UserNotification)),
        );
      },
      (err) => handleFirestoreError(err, OperationType.LIST, notifPath),
    );

    return () => {
      unsubMyReq();
      unsubWish();
      unsubNotif();
    };
  }, [authReady, user]);

  // Admin Listeners
  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAllRequests([]);
      setAllUsers([]);
      setContactMessages([]);
      return;
    }

    const unsubAllReq = onSnapshot(
      query(collection(db, 'adoption_requests'), orderBy('createdAt', 'desc')),
      (snap) => {
        setAllRequests(snap.docs.map((d) => ({ id: d.id, ...d.data() } as AdoptionRequest)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'adoption_requests'),
    );

    const unsubUsers = onSnapshot(
      collection(db, 'users'),
      (snap) => {
        setAllUsers(snap.docs.map((d) => d.data() as UserPublicProfile));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'users'),
    );

    const unsubContacts = onSnapshot(
      query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc')),
      (snap) => {
        setContactMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() } as ContactMessage)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'contact_messages'),
    );

    return () => {
      unsubAllReq();
      unsubUsers();
      unsubContacts();
    };
  }, [authReady, user, isAdmin]);

  const isPreviewCatalog = !loadingCatalog && firestoreAnimals.length === 0;
  const shelters = firestoreShelters.length > 0 ? firestoreShelters : INITIAL_SHELTERS;
  const animals = firestoreAnimals.length > 0 ? firestoreAnimals : INITIAL_ANIMALS;
  const adoptionHistory = firestoreHistory.length > 0 ? firestoreHistory : INITIAL_HISTORY;

  const toggleWishlist = useCallback(
    async (animal: Animal): Promise<boolean> => {
      if (!user) throw new Error('Silakan masuk dengan Google untuk menyimpan wishlist.');
      if (isPreviewCatalog) {
        throw new Error('Katalog shelter sedang disiapkan oleh Admin. Silakan coba sesaat lagi.');
      }
      const wishRef = doc(db, 'users', user.uid, 'wishlist', animal.id);
      const exists = wishlist.some((w) => w.animalId === animal.id);
      const path = `users/${user.uid}/wishlist/${animal.id}`;
      try {
        if (exists) {
          await deleteDoc(wishRef);
          return false;
        } else {
          await setDoc(wishRef, {
            userId: user.uid,
            animalId: animal.id,
            animalName: clampString(
              animal.name,
              getEntityMaxLength('WishlistItem', 'animalName', 80),
            ),
            species: animal.species,
            imageUrl: clampString(
              animal.imageUrl,
              getEntityMaxLength('WishlistItem', 'imageUrl', 450000),
            ),
            shelterCity: clampString(
              animal.city,
              getEntityMaxLength('WishlistItem', 'shelterCity', 80),
            ),
            createdAt: serverTimestamp(),
          });
          return true;
        }
      } catch (err) {
        handleFirestoreError(err, exists ? OperationType.DELETE : OperationType.CREATE, path);
      }
    },
    [user, wishlist, isPreviewCatalog],
  );

  const submitAdoptionRequest = useCallback(
    async (input: AdoptionFormInput): Promise<string> => {
      if (!user) throw new Error('Anda harus masuk untuk mengirim pengajuan adopsi.');
      if (isPreviewCatalog) {
        throw new Error('Data shelter belum aktif di database. Admin perlu login terlebih dahulu untuk inisialisasi katalog.');
      }

      const reqId = sanitizeId(`req-${user.uid.slice(0, 6)}-${input.animal.id}-${Date.now()}`);
      const path = `adoption_requests/${reqId}`;

      try {
        await setDoc(doc(db, 'adoption_requests', reqId), {
          userId: user.uid,
          animalId: input.animal.id,
          animalName: clampString(
            input.animal.name,
            getEntityMaxLength('AdoptionRequest', 'animalName', 80),
          ),
          animalSpecies: input.animal.species,
          animalImageUrl: clampString(
            input.animal.imageUrl,
            getEntityMaxLength('AdoptionRequest', 'animalImageUrl', 450000),
          ),
          shelterName: clampString(
            input.animal.shelterName,
            getEntityMaxLength('AdoptionRequest', 'shelterName', 120),
          ),
          shelterCity: clampString(
            input.animal.city,
            getEntityMaxLength('AdoptionRequest', 'shelterCity', 80),
          ),
          fullName: clampString(
            input.fullName,
            getEntityMaxLength('AdoptionRequest', 'fullName', 100),
          ),
          email: clampString(input.email, getEntityMaxLength('AdoptionRequest', 'email', 150)),
          phone: clampString(input.phone, getEntityMaxLength('AdoptionRequest', 'phone', 30)),
          address: clampString(
            input.address,
            getEntityMaxLength('AdoptionRequest', 'address', 300),
          ),
          occupation: clampString(
            input.occupation,
            getEntityMaxLength('AdoptionRequest', 'occupation', 100),
          ),
          petExperience: clampString(
            input.petExperience,
            getEntityMaxLength('AdoptionRequest', 'petExperience', 400),
          ),
          reason: clampString(
            input.reason,
            getEntityMaxLength('AdoptionRequest', 'reason', 800),
          ),
          housingCondition: clampString(
            input.housingCondition,
            getEntityMaxLength('AdoptionRequest', 'housingCondition', 200),
          ),
          commitmentAgreed: true,
          status: 'pending',
          adminNotes: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        return reqId;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user, isPreviewCatalog],
  );

  const updatePendingRequest = useCallback(
    async (
      requestId: string,
      updates: {
        phone: string;
        address: string;
        occupation: string;
        petExperience: string;
        reason: string;
        housingCondition: string;
      },
    ) => {
      const path = `adoption_requests/${requestId}`;
      try {
        await updateDoc(doc(db, 'adoption_requests', requestId), {
          phone: clampString(updates.phone, getEntityMaxLength('AdoptionRequest', 'phone', 30)),
          address: clampString(
            updates.address,
            getEntityMaxLength('AdoptionRequest', 'address', 300),
          ),
          occupation: clampString(
            updates.occupation,
            getEntityMaxLength('AdoptionRequest', 'occupation', 100),
          ),
          petExperience: clampString(
            updates.petExperience,
            getEntityMaxLength('AdoptionRequest', 'petExperience', 400),
          ),
          reason: clampString(
            updates.reason,
            getEntityMaxLength('AdoptionRequest', 'reason', 800),
          ),
          housingCondition: clampString(
            updates.housingCondition,
            getEntityMaxLength('AdoptionRequest', 'housingCondition', 200),
          ),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [],
  );

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      if (!user) return;
      const path = `users/${user.uid}/notifications/${notificationId}`;
      try {
        await updateDoc(doc(db, 'users', user.uid, 'notifications', notificationId), {
          read: true,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [user],
  );

  const submitContactMessage = useCallback(
    async (input: { name: string; email: string; subject: string; message: string }) => {
      if (!user) throw new Error('Silakan masuk dengan Google untuk mengirim pesan dukungan.');
      const msgId = sanitizeId(`msg-${user.uid.slice(0, 6)}-${Date.now()}`);
      const path = `contact_messages/${msgId}`;
      try {
        await setDoc(doc(db, 'contact_messages', msgId), {
          userId: user.uid,
          name: clampString(input.name, getEntityMaxLength('ContactMessage', 'name', 100)),
          email: clampString(input.email, getEntityMaxLength('ContactMessage', 'email', 150)),
          subject: clampString(
            input.subject,
            getEntityMaxLength('ContactMessage', 'subject', 120),
          ),
          message: clampString(
            input.message,
            getEntityMaxLength('ContactMessage', 'message', 1000),
          ),
          status: 'open',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    },
    [user],
  );

  const adminSaveAnimal = useCallback(
    async (animalData: Omit<Animal, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew ? sanitizeId(`animal-${animalData.name}-${Date.now()}`) : animalData.id;
      const path = `animals/${id}`;
      const payload = {
        id,
        name: clampString(animalData.name, getEntityMaxLength('Animal', 'name', 80)),
        species: animalData.species,
        breed: clampString(animalData.breed, getEntityMaxLength('Animal', 'breed', 80)),
        ageMonths: Number(animalData.ageMonths),
        ageLabel: clampString(animalData.ageLabel, getEntityMaxLength('Animal', 'ageLabel', 40)),
        ageCategory: animalData.ageCategory,
        gender: animalData.gender,
        shelterId: animalData.shelterId,
        shelterName: clampString(
          animalData.shelterName,
          getEntityMaxLength('Animal', 'shelterName', 120),
        ),
        city: clampString(animalData.city, getEntityMaxLength('Animal', 'city', 80)),
        address: clampString(animalData.address, getEntityMaxLength('Animal', 'address', 250)),
        lat: Number(animalData.lat),
        lng: Number(animalData.lng),
        status: animalData.status,
        healthStatus: clampString(
          animalData.healthStatus,
          getEntityMaxLength('Animal', 'healthStatus', 160),
        ),
        vaccinationHistory: clampString(
          animalData.vaccinationHistory,
          getEntityMaxLength('Animal', 'vaccinationHistory', 200),
        ),
        temperament: clampString(
          animalData.temperament,
          getEntityMaxLength('Animal', 'temperament', 160),
        ),
        description: clampString(
          animalData.description,
          getEntityMaxLength('Animal', 'description', 1200),
        ),
        imageUrl: clampString(
          animalData.imageUrl,
          getEntityMaxLength('Animal', 'imageUrl', 450000),
        ),
        updatedAt: serverTimestamp(),
      };

      try {
        if (isNew) {
          await setDoc(doc(db, 'animals', id), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'animals', id), payload);
        }
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    },
    [],
  );

  const adminDeleteAnimal = useCallback(async (animalId: string) => {
    const path = `animals/${animalId}`;
    try {
      await deleteDoc(doc(db, 'animals', animalId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  }, []);

  const adminSaveShelter = useCallback(
    async (shelterData: Omit<Shelter, 'createdAt'>, isNew: boolean) => {
      const id = isNew ? sanitizeId(`shelter-${shelterData.city}-${Date.now()}`) : shelterData.id;
      const path = `shelters/${id}`;
      const payload = {
        id,
        name: clampString(shelterData.name, getEntityMaxLength('Shelter', 'name', 120)),
        city: clampString(shelterData.city, getEntityMaxLength('Shelter', 'city', 80)),
        district: clampString(shelterData.district, getEntityMaxLength('Shelter', 'district', 80)),
        address: clampString(shelterData.address, getEntityMaxLength('Shelter', 'address', 250)),
        lat: Number(shelterData.lat),
        lng: Number(shelterData.lng),
        hours: clampString(shelterData.hours, getEntityMaxLength('Shelter', 'hours', 80)),
      };
      try {
        if (isNew) {
          await setDoc(doc(db, 'shelters', id), {
            ...payload,
            createdAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'shelters', id), payload);
        }
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    },
    [],
  );

  const adminUpdateRequestStatus = useCallback(
    async (request: AdoptionRequest, newStatus: RequestStatus, adminNotes: string) => {
      const batch = writeBatch(db);
      const reqRef = doc(db, 'adoption_requests', request.id);
      batch.update(reqRef, {
        status: newStatus,
        adminNotes: clampString(
          adminNotes,
          getEntityMaxLength('AdoptionRequest', 'adminNotes', 500),
        ),
        updatedAt: serverTimestamp(),
      });

      const targetAnimal = animals.find((a) => a.id === request.animalId);
      if (targetAnimal && !isPreviewCatalog) {
        let nextAnimalStatus: AnimalStatus = targetAnimal.status;
        if (newStatus === 'under_review' || newStatus === 'approved') {
          nextAnimalStatus = 'in_process';
        } else if (newStatus === 'completed') {
          nextAnimalStatus = 'adopted';
        } else if (newStatus === 'rejected') {
          nextAnimalStatus = 'available';
        }
        batch.update(doc(db, 'animals', targetAnimal.id), {
          status: nextAnimalStatus,
          updatedAt: serverTimestamp(),
        });
      }

      const notifId = sanitizeId(`notif-${request.id}-${newStatus}-${Date.now()}`);
      const statusTextMap: Record<RequestStatus, string> = {
        pending: 'Menunggu Pemeriksaan',
        under_review: 'Sedang Diperiksa',
        approved: 'Disetujui untuk Penjemputan',
        rejected: 'Belum Dapat Disetujui',
        completed: 'Adopsi Selesai',
      };
      const title = clampString(
        `Status Adopsi ${request.animalName}: ${statusTextMap[newStatus]}`,
        getEntityMaxLength('UserNotification', 'title', 120),
      );
      const message = clampString(
        adminNotes.trim()
          ? `Catatan shelter: ${adminNotes.trim()}`
          : `Pengajuan adopsi Anda untuk ${request.animalName} diperbarui menjadi "${statusTextMap[newStatus]}".`,
        getEntityMaxLength('UserNotification', 'message', 400),
      );

      batch.set(doc(db, 'users', request.userId, 'notifications', notifId), {
        userId: request.userId,
        requestId: request.id,
        animalId: request.animalId,
        animalName: clampString(
          request.animalName,
          getEntityMaxLength('UserNotification', 'animalName', 80),
        ),
        status: newStatus,
        title,
        message,
        read: false,
        createdAt: serverTimestamp(),
      });

      if (newStatus === 'completed' && targetAnimal) {
        const histId = sanitizeId(`hist-${request.animalId}-${Date.now()}`);
        const firstName = request.fullName.trim().split(/\s+/)[0] || 'Sahabat PAWPAL';
        const nowLabel = new Intl.DateTimeFormat('id-ID', {
          month: 'long',
          year: 'numeric',
        }).format(new Date());

        batch.set(doc(db, 'adoption_history', histId), {
          animalId: targetAnimal.id,
          animalName: targetAnimal.name,
          animalSpecies: targetAnimal.species,
          animalBreed: targetAnimal.breed,
          animalImageUrl: targetAnimal.imageUrl,
          adopterFirstName: clampString(
            firstName,
            getEntityMaxLength('AdoptionHistory', 'adopterFirstName', 50),
          ),
          city: clampString(
            request.shelterCity,
            getEntityMaxLength('AdoptionHistory', 'city', 80),
          ),
          story: clampString(
            request.reason || `${targetAnimal.name} resmi mendapatkan rumah barunya melalui PAWPAL.`,
            getEntityMaxLength('AdoptionHistory', 'story', 600),
          ),
          adoptedDateLabel: clampString(
            nowLabel,
            getEntityMaxLength('AdoptionHistory', 'adoptedDateLabel', 50),
          ),
          createdAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `adoption_requests/${request.id}`);
      }
    },
    [animals, isPreviewCatalog],
  );

  const adminResolveContactMessage = useCallback(async (messageId: string) => {
    const path = `contact_messages/${messageId}`;
    try {
      await updateDoc(doc(db, 'contact_messages', messageId), {
        status: 'resolved',
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }, []);

  return (
    <PawpalDataContext.Provider
      value={{
        shelters,
        animals,
        adoptionHistory,
        myRequests,
        allRequests,
        wishlist,
        notifications,
        allUsers,
        contactMessages,
        loadingCatalog,
        isPreviewCatalog,
        toggleWishlist,
        submitAdoptionRequest,
        updatePendingRequest,
        markNotificationRead,
        submitContactMessage,
        adminSaveAnimal,
        adminDeleteAnimal,
        adminSaveShelter,
        adminUpdateRequestStatus,
        adminResolveContactMessage,
        seedInitialData,
      }}
    >
      {children}
    </PawpalDataContext.Provider>
  );
};

export function usePawpalData(): PawpalDataContextValue {
  const ctx = useContext(PawpalDataContext);
  if (!ctx) throw new Error('usePawpalData must be used within PawpalDataProvider');
  return ctx;
}
