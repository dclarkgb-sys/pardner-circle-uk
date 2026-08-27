import { 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  Timestamp,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { PlatformStabilitySnapshot } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid || null,
      email: auth.currentUser?.email || null,
      emailVerified: auth.currentUser?.emailVerified || null,
      isAnonymous: auth.currentUser?.isAnonymous || null,
      tenantId: auth.currentUser?.tenantId || null,
      providerInfo: auth.currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const COLLECTION_NAME = 'platformStabilitySnapshots';

/**
 * Creates and stores a new platform stability snapshot in Firestore.
 * Automatically provisions the "platformStabilitySnapshots" collection on first write.
 */
export async function createPlatformStabilitySnapshot(
  snapshot: Omit<PlatformStabilitySnapshot, 'id'>
): Promise<string> {
  const path = COLLECTION_NAME;
  try {
    const docData = {
      ...snapshot,
      timestamp: snapshot.timestamp || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      serverCreatedAt: serverTimestamp(),
      capturedBy: snapshot.capturedBy || auth.currentUser?.email || 'system_governance',
    };

    // Firestore will automatically create the "platformStabilitySnapshots" collection
    const docRef = await addDoc(collection(db, COLLECTION_NAME), docData);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/**
 * Fetches recent platform stability snapshots ordered by timestamp descending.
 */
export async function getPlatformStabilitySnapshots(maxCount: number = 20): Promise<PlatformStabilitySnapshot[]> {
  const path = COLLECTION_NAME;
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(maxCount)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({
      id: doc.id,
      snapshotId: doc.id,
      ...(doc.data() as Omit<PlatformStabilitySnapshot, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/**
 * Subscribes to real-time updates for platform stability snapshots.
 */
export function subscribePlatformStabilitySnapshots(
  callback: (snapshots: PlatformStabilitySnapshot[]) => void,
  maxCount: number = 20
): () => void {
  const path = COLLECTION_NAME;
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      orderBy('createdAt', 'desc'),
      limit(maxCount)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          snapshotId: doc.id,
          ...(doc.data() as Omit<PlatformStabilitySnapshot, 'id'>),
        }));
        callback(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
