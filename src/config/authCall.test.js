import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';

const authApi = vi.hoisted(() => ({ getAuth: vi.fn(() => 'auth'), signInWithEmailAndPassword: vi.fn(), createUserWithEmailAndPassword: vi.fn(), signOut: vi.fn(), onAuthStateChanged: vi.fn() }));
const storeApi = vi.hoisted(() => ({ getFirestore: vi.fn(() => 'db'), doc: vi.fn(), setDoc: vi.fn(), addDoc: vi.fn() }));
vi.mock('./firebaseConfig', () => ({ default: { app: 'mock' } }));
vi.mock('firebase/auth', () => authApi);
vi.mock('firebase/firestore', () => storeApi);

import * as authCalls from './authCall';

beforeEach(() => {
  vi.clearAllMocks(); authApi.getAuth.mockReturnValue('auth'); storeApi.getFirestore.mockReturnValue('db'); storeApi.doc.mockReturnValue('user-ref'); authApi.signInWithEmailAndPassword.mockResolvedValue({ user: {} }); authApi.signOut.mockResolvedValue();
});
afterEach(() => vi.restoreAllMocks());

describe('authCall Firebase adapter', () => {
  it('signs in with supplied credentials and propagates rejection', async () => {
    await authCalls.signInUser('a@test.es', 'secret');
    expect(authApi.signInWithEmailAndPassword).toHaveBeenCalledWith('auth', 'a@test.es', 'secret');
    authApi.signInWithEmailAndPassword.mockRejectedValueOnce(new Error('invalid'));
    await expect(authCalls.signInUser('a', 'bad')).rejects.toThrow('invalid');
  });

  it('creates account then persists its profile, while propagating account failures', async () => {
    authApi.createUserWithEmailAndPassword.mockResolvedValue({ user: { uid: 'uid-1' } });
    await authCalls.createUser('users', 'a@test.es', 'pw', 'Ana', 'Diaz');
    expect(storeApi.setDoc).toHaveBeenCalledWith('user-ref', expect.objectContaining({ id_user: 'uid-1', name: 'Ana', lastname: 'Diaz', email: 'a@test.es' }));
    authApi.createUserWithEmailAndPassword.mockRejectedValueOnce(new Error('exists'));
    await expect(authCalls.createUser('users', 'a', 'p', 'n', 'l')).rejects.toThrow('exists');
  });

  it('creates a default permission document', async () => {
    await authCalls.createUserDocument('users', { uid: 'u-1' }, 'Ana', 'Diaz', 'a@test.es');
    expect(storeApi.doc).toHaveBeenCalledWith('db', 'users', 'a@test.es');
    expect(storeApi.setDoc).toHaveBeenCalledWith('user-ref', expect.objectContaining({
      id_user: 'u-1', name: 'Ana', lastname: 'Diaz', email: 'a@test.es',
      permissions: { Read: true, Write: false, Delete: false }, created_at: expect.any(Date),
    }));
  });

  it('signs out and logs signout errors', async () => {
    authCalls.logoutFirebase(); expect(authApi.signOut).toHaveBeenCalledWith('auth');
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    authApi.signOut.mockRejectedValueOnce(new Error('offline'));
    authCalls.logoutFirebase(); await new Promise((resolve) => setTimeout(resolve, 0));
    expect(log).toHaveBeenCalled();
  });

  it('subscribes to auth state and forwards Firebase user', () => {
    let firebaseCallback; authApi.onAuthStateChanged.mockImplementation((_auth, callback) => { firebaseCallback = callback; });
    const listener = vi.fn(); authCalls.userListener(listener); firebaseCallback({ uid: 'u' });
    expect(authApi.onAuthStateChanged).toHaveBeenCalledWith('auth', expect.any(Function));
    expect(listener).toHaveBeenCalledWith({ uid: 'u' });
  });
});
