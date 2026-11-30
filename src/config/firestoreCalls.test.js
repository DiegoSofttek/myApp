import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';

const firebase = vi.hoisted(() => ({
  collection: vi.fn(), query: vi.fn(), where: vi.fn(), getDocs: vi.fn(), getFirestore: vi.fn(() => 'db'),
  addDoc: vi.fn(), orderBy: vi.fn(), updateDoc: vi.fn(), doc: vi.fn(), deleteDoc: vi.fn(),
}));
vi.mock('./firebaseConfig', () => ({ default: { name: 'fake-app' } }));
vi.mock('firebase/firestore', () => firebase);

import * as calls from './firestoreCalls';

beforeEach(() => {
  vi.clearAllMocks();
  firebase.getFirestore.mockReturnValue('db');
  firebase.collection.mockReturnValue('collection-ref');
  firebase.where.mockReturnValue('where-clause');
  firebase.orderBy.mockReturnValue('order-clause');
  firebase.query.mockReturnValue('query-ref');
  firebase.doc.mockReturnValue('doc-ref');
});
afterEach(() => vi.restoreAllMocks());

describe('firestoreCalls', () => {
  it('builds user query and returns Firebase snapshot', async () => {
    const snapshot = { empty: false }; firebase.getDocs.mockResolvedValue(snapshot);
    await expect(calls.readDataUserFirestore('users', 'email', 'a@test.es')).resolves.toBe(snapshot);
    expect(firebase.collection).toHaveBeenCalledWith('db', 'users');
    expect(firebase.where).toHaveBeenCalledWith('email', '==', 'a@test.es');
    expect(firebase.query).toHaveBeenCalledWith('collection-ref', 'where-clause');
    expect(firebase.getDocs).toHaveBeenCalledWith('query-ref');
  });

  it('builds ordered task query and returns snapshot', async () => {
    const snapshot = { empty: true }; firebase.getDocs.mockResolvedValue(snapshot);
    await expect(calls.readDataTasksFirestore('tasks', 'created_at')).resolves.toBe(snapshot);
    expect(firebase.orderBy).toHaveBeenCalledWith('created_at');
    expect(firebase.query).toHaveBeenCalledWith('collection-ref', 'order-clause');
  });

  it('adds a task then stores its generated id', async () => {
    firebase.addDoc.mockResolvedValue({ id: 'generated-id' });
    await calls.createTaksFirestore('tasks', { title: 'Task' });
    expect(firebase.addDoc).toHaveBeenCalledWith('collection-ref', { title: 'Task' });
    expect(firebase.doc).toHaveBeenCalledWith('db', 'tasks', 'generated-id');
    expect(firebase.updateDoc).toHaveBeenCalledWith('doc-ref', { id_task: 'generated-id' });
  });

  it.each([
    ['createTaksFirestore', () => { firebase.addDoc.mockRejectedValue(new Error('add failed')); return calls.createTaksFirestore('tasks', {}); }],
    ['updateTaskFirestore', () => { firebase.updateDoc.mockRejectedValue(new Error('update failed')); return calls.updateTaskFirestore('tasks', '1', {}); }],
    ['deleteTaskFirestore', () => { firebase.deleteDoc.mockRejectedValue(new Error('delete failed')); return calls.deleteTaskFirestore('tasks', '1'); }],
  ])('logs but does not throw when %s fails', async (_name, invoke) => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    await expect(invoke()).resolves.toBeUndefined();
    expect(log).toHaveBeenCalled();
  });

  it('updates and deletes the correctly addressed document', async () => {
    const task = { title: 'changed' };
    await calls.updateTaskFirestore('tasks', 'task-1', task);
    expect(firebase.updateDoc).toHaveBeenCalledWith('doc-ref', task);
    await calls.deleteTaskFirestore('tasks', 'task-1');
    expect(firebase.deleteDoc).toHaveBeenCalledWith('doc-ref');
    expect(firebase.doc).toHaveBeenCalledWith('db', 'tasks', 'task-1');
  });
});
