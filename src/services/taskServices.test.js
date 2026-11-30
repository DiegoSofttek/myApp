import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../config/firestoreCalls', () => ({
  createTaksFirestore: vi.fn(), deleteTaskFirestore: vi.fn(),
  readDataTasksFirestore: vi.fn(), readDataUserFirestore: vi.fn(), updateTaskFirestore: vi.fn(),
}));
vi.mock('sweetalert2', () => ({ default: { fire: vi.fn() } }));

import Swal from 'sweetalert2';
import * as firestore from '../config/firestoreCalls';
import { createTaskService, deleteTaskService, getUserPermissionService, readTasksService, updateTaskService } from './taskServices';

afterEach(() => vi.restoreAllMocks());

describe('taskServices', () => {
  it.each([['', 'content'], ['title', '   '], ['  ', 'content']])('rejects blank task fields', async (title, content) => {
    const setters = [vi.fn(), vi.fn(), vi.fn()];
    const refresh = vi.fn();
    await createTaskService(title, content, { email: 'u@test.dev' }, ...setters, refresh);
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'El título y el contenido no pueden estar vacíos', 'error');
    expect(firestore.createTaksFirestore).not.toHaveBeenCalled();
    setters.forEach((setter) => expect(setter).not.toHaveBeenCalled());
    expect(refresh).not.toHaveBeenCalled();
  });

  it('creates, clears, refreshes and announces a valid task', async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date('2024-03-04T05:06:07Z'));
    const setTitle = vi.fn(), setContent = vi.fn(), setTasks = vi.fn(), refresh = vi.fn().mockResolvedValue();
    await createTaskService('Title', 'Content', { email: 'u@test.dev' }, setTitle, setContent, setTasks, refresh);
    expect(firestore.createTaksFirestore).toHaveBeenCalledWith('tasks', expect.objectContaining({ title: 'Title', content: 'Content', creator: 'u@test.dev', created_at: new Date('2024-03-04T05:06:07Z') }));
    expect(setTitle).toHaveBeenCalledWith(''); expect(setContent).toHaveBeenCalledWith('');
    expect(refresh).toHaveBeenCalledWith(setTasks); expect(Swal.fire).toHaveBeenCalledWith('Tarea Agregada', '', 'success');
    vi.useRealTimers();
  });

  it('updates an existing task and does nothing without one', async () => {
    const edit = { id_task: 't1', creator: 'u', extra: true }, setEdit = vi.fn(), setTitle = vi.fn(), setContent = vi.fn(), setTasks = vi.fn(), refresh = vi.fn();
    await updateTaskService(edit, 'new title', 'new content', setEdit, setTitle, setContent, setTasks, refresh);
    expect(firestore.updateTaskFirestore).toHaveBeenCalledWith('tasks', 't1', { ...edit, title: 'new title', content: 'new content' });
    expect(setEdit).toHaveBeenCalledWith(null); expect(setTitle).toHaveBeenCalledWith(''); expect(setContent).toHaveBeenCalledWith(''); expect(refresh).toHaveBeenCalledWith(setTasks);
    vi.clearAllMocks(); await updateTaskService(null, 'a', 'b', setEdit, setTitle, setContent, setTasks, refresh);
    expect(firestore.updateTaskFirestore).not.toHaveBeenCalled(); expect(refresh).not.toHaveBeenCalled();
  });

  it('deletes then refreshes tasks', async () => {
    const setTasks = vi.fn(), refresh = vi.fn();
    await deleteTaskService('t1', setTasks, refresh);
    expect(firestore.deleteTaskFirestore).toHaveBeenCalledWith('tasks', 't1'); expect(refresh).toHaveBeenCalledWith(setTasks);
  });

  it('reads permissions, logs errors, and maps task snapshots', async () => {
    const permission = { Read: true }; const setPermission = vi.fn();
    firestore.readDataUserFirestore.mockResolvedValue({ empty: false, docs: [{ data: () => ({ permissions: permission }) }] });
    await getUserPermissionService({ email: 'u@test.dev' }, setPermission);
    expect(setPermission).toHaveBeenCalledWith(permission);
    firestore.readDataUserFirestore.mockResolvedValue({ empty: true }); await getUserPermissionService({ email: 'u@test.dev' }, setPermission);
    expect(setPermission).toHaveBeenCalledTimes(1);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {}); firestore.readDataUserFirestore.mockRejectedValue(new Error('offline'));
    await getUserPermissionService({ email: 'u@test.dev' }, setPermission); expect(log).toHaveBeenCalled();
    const setTasks = vi.fn(); firestore.readDataTasksFirestore.mockResolvedValue({ empty: false, docs: [{ data: () => ({ id_task: '1' }) }] });
    await readTasksService(setTasks); expect(setTasks).toHaveBeenCalledWith([{ id_task: '1' }]);
    firestore.readDataTasksFirestore.mockResolvedValue({ empty: true }); await readTasksService(setTasks); expect(setTasks).toHaveBeenLastCalledWith([]);
  });
});
