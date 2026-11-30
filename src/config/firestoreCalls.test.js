import { afterEach, describe, expect, it, vi } from 'vitest';

const api = vi.hoisted(() => ({ collection: vi.fn(), query: vi.fn(), where: vi.fn(), getDocs: vi.fn(), getFirestore: vi.fn(() => ({ db: 'mock' })), addDoc: vi.fn(), orderBy: vi.fn(), updateDoc: vi.fn(), doc: vi.fn(), deleteDoc: vi.fn() }));
vi.mock('./firebaseConfig', () => ({ default: { app: 'fake' } }));
vi.mock('firebase/firestore', () => api);
import { createTaksFirestore, deleteTaskFirestore, readDataTasksFirestore, readDataUserFirestore, updateTaskFirestore } from './firestoreCalls';

afterEach(() => vi.restoreAllMocks());
describe('firestoreCalls', () => {
  it('builds user and task queries and returns their snapshots', async () => {
    const userCollection = {}, predicate = {}, userQuery = {}, snapshot = { docs: [] };
    api.collection.mockReturnValueOnce(userCollection); api.where.mockReturnValue(predicate); api.query.mockReturnValueOnce(userQuery); api.getDocs.mockResolvedValueOnce(snapshot);
    await expect(readDataUserFirestore('users', 'email', 'a@b.dev')).resolves.toBe(snapshot);
    expect(api.collection).toHaveBeenCalledWith({ db: 'mock' }, 'users'); expect(api.where).toHaveBeenCalledWith('email', '==', 'a@b.dev'); expect(api.query).toHaveBeenCalledWith(userCollection, predicate);
    const taskCollection = {}, order = {}, taskQuery = {}, taskSnapshot = { empty: true };
    api.collection.mockReturnValueOnce(taskCollection); api.orderBy.mockReturnValue(order); api.query.mockReturnValueOnce(taskQuery); api.getDocs.mockResolvedValueOnce(taskSnapshot);
    await expect(readDataTasksFirestore('tasks', 'created_at')).resolves.toBe(taskSnapshot);
    expect(api.query).toHaveBeenLastCalledWith(taskCollection, order);
  });
  it('adds a task then writes its generated id', async () => {
    const collectionRef = {}, taskRef = {}; api.collection.mockReturnValue(collectionRef); api.addDoc.mockResolvedValue({ id: 'new-id' }); api.doc.mockReturnValue(taskRef);
    await createTaksFirestore('tasks', { title: 'T' });
    expect(api.addDoc).toHaveBeenCalledWith(collectionRef, { title: 'T' }); expect(api.doc).toHaveBeenCalledWith({ db: 'mock' }, 'tasks', 'new-id'); expect(api.updateDoc).toHaveBeenCalledWith(taskRef, { id_task: 'new-id' });
  });
  it('logs and resolves firestore write failures', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {}); api.collection.mockReturnValue({}); api.addDoc.mockRejectedValue(new Error('no network'));
    await expect(createTaksFirestore('tasks', {})).resolves.toBeUndefined(); expect(log).toHaveBeenCalled();
  });
  it('updates/deletes correct references and catches their failures', async () => {
    const reference = {}; api.doc.mockReturnValue(reference);
    await updateTaskFirestore('tasks', 'id', { title: 'x' }); expect(api.updateDoc).toHaveBeenCalledWith(reference, { title: 'x' });
    await deleteTaskFirestore('tasks', 'id'); expect(api.deleteDoc).toHaveBeenCalledWith(reference);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {}); api.updateDoc.mockRejectedValueOnce(new Error('bad')); api.deleteDoc.mockRejectedValueOnce(new Error('bad'));
    await expect(updateTaskFirestore('tasks', 'id', {})).resolves.toBeUndefined(); await expect(deleteTaskFirestore('tasks', 'id')).resolves.toBeUndefined(); expect(log).toHaveBeenCalledTimes(2);
  });
});
