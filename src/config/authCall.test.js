import { afterEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({ addDoc: vi.fn(), doc: vi.fn(), getFirestore: vi.fn(() => ({ db: 'mock' })), setDoc: vi.fn() }));
const authApi = vi.hoisted(() => ({ getAuth: vi.fn(() => ({ auth: 'mock' })), signInWithEmailAndPassword: vi.fn(), createUserWithEmailAndPassword: vi.fn(), signOut: vi.fn(), onAuthStateChanged: vi.fn() }));
vi.mock('./firebaseConfig', () => ({ default: { fakeApp: true } }));
vi.mock('firebase/firestore', () => firestore); vi.mock('firebase/auth', () => authApi);
import { createUser, createUserDocument, logoutFirebase, signInUser, userListener } from './authCall';

afterEach(() => vi.restoreAllMocks());
describe('authCall', () => {
  it('signs in with initialized auth and propagates credentials failures', async () => {
    authApi.signInWithEmailAndPassword.mockResolvedValue({ user: {} }); await expect(signInUser('a@b.dev', 'secret')).resolves.toBeUndefined();
    expect(authApi.signInWithEmailAndPassword).toHaveBeenCalledWith({ auth: 'mock' }, 'a@b.dev', 'secret');
    authApi.signInWithEmailAndPassword.mockRejectedValueOnce(new Error('invalid')); await expect(signInUser('a', 'bad')).rejects.toThrow('invalid');
  });
  it('creates account then its document, and propagates registration errors', async () => {
    const ref = {}; firestore.doc.mockReturnValue(ref); authApi.createUserWithEmailAndPassword.mockResolvedValue({ user: { uid: 'u1' } });
    await createUser('users', 'a@b.dev', 'secret', 'Ana', 'Diaz');
    expect(authApi.createUserWithEmailAndPassword).toHaveBeenCalledWith({ auth: 'mock' }, 'a@b.dev', 'secret'); expect(firestore.setDoc).toHaveBeenCalledWith(ref, expect.objectContaining({ id_user: 'u1', name: 'Ana', lastname: 'Diaz', email: 'a@b.dev', permissions: { Read: true, Write: false, Delete: false }, created_at: expect.any(Date) }));
    authApi.createUserWithEmailAndPassword.mockRejectedValueOnce(new Error('exists')); await expect(createUser('users', 'a', 'p', 'n', 'l')).rejects.toThrow('exists');
  });
  it('persists user documents with safe default permissions', async () => {
    const ref = {}; firestore.doc.mockReturnValue(ref); await createUserDocument('users', { uid: 'u2' }, 'N', 'L', 'n@x.dev');
    expect(firestore.doc).toHaveBeenCalledWith({ db: 'mock' }, 'users', 'n@x.dev'); expect(firestore.setDoc).toHaveBeenCalledWith(ref, expect.objectContaining({ id_user: 'u2', permissions: { Read: true, Write: false, Delete: false } }));
  });
  it('signs out, logs signout failure without rejection, and forwards auth listener users', async () => {
    authApi.signOut.mockReturnValue(Promise.resolve()); expect(logoutFirebase()).toBeUndefined();
    const log = vi.spyOn(console, 'log').mockImplementation(() => {}); authApi.signOut.mockReturnValueOnce(Promise.reject(new Error('offline'))); logoutFirebase(); await new Promise((resolve) => setTimeout(resolve, 0)); expect(log).toHaveBeenCalled();
    const listener = vi.fn(); userListener(listener); const callback = authApi.onAuthStateChanged.mock.calls.at(-1)[1]; callback({ uid: 'u3' }); expect(listener).toHaveBeenCalledWith({ uid: 'u3' });
  });
});
