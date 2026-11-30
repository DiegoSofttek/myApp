import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';

vi.mock('../config/firestoreCalls', () => ({
  createTaksFirestore: vi.fn(), deleteTaskFirestore: vi.fn(),
  readDataTasksFirestore: vi.fn(), readDataUserFirestore: vi.fn(), updateTaskFirestore: vi.fn(),
}));
vi.mock('sweetalert2', () => ({ default: { fire: vi.fn() } }));

import Swal from 'sweetalert2';
import * as firestore from '../config/firestoreCalls';
import {
  createTaskService, deleteTaskService, getUserPermissionService,
  readTasksService, updateTaskService,
} from './taskServices';

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.restoreAllMocks());

describe('taskServices', () => {
  it.each(['', '   '])('rejects blank title without side effects', async (title) => {
    const setters = [vi.fn(), vi.fn(), vi.fn()];
    await createTaskService(title, 'content', { email: 'a@test.es' }, ...setters, vi.fn());
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'El título y el contenido no pueden estar vacíos', 'error');
    expect(firestore.createTaksFirestore).not.toHaveBeenCalled();
    setters.forEach((setter) => expect(setter).not.toHaveBeenCalled());
  });

  it('rejects blank content without side effects', async () => {
    await createTaskService('title', ' ', { email: 'a@test.es' }, vi.fn(), vi.fn(), vi.fn(), vi.fn());
    expect(Swal.fire).toHaveBeenCalledWith('Error', 'El título y el contenido no pueden estar vacíos', 'error');
    expect(firestore.createTaksFirestore).not.toHaveBeenCalled();
  });

  it('creates a valid task, clears fields, refreshes and reports success', async () => {
    const setTitle = vi.fn(), setContent = vi.fn(), setTasks = vi.fn(), refresh = vi.fn().mockResolvedValue();
    await createTaskService('Title', 'Content', { email: 'me@test.es' }, setTitle, setContent, setTasks, refresh);
    expect(firestore.createTaksFirestore).toHaveBeenCalledWith('tasks', expect.objectContaining({
      title: 'Title', content: 'Content', creator: 'me@test.es', created_at: expect.any(Date),
    }));
    expect(setTitle).toHaveBeenCalledWith('');
    expect(setContent).toHaveBeenCalledWith('');
    expect(refresh).toHaveBeenCalledWith(setTasks);
    expect(Swal.fire).toHaveBeenCalledWith('Tarea Agregada', '', 'success');
  });

  it('maps task snapshot documents, including an empty snapshot', async () => {
    const setTasks = vi.fn();
    firestore.readDataTasksFirestore.mockResolvedValueOnce({ empty: false, docs: [{ data: () => ({ id_task: '1' }) }] });
    await readTasksService(setTasks);
    expect(setTasks).toHaveBeenCalledWith([{ id_task: '1' }]);
    firestore.readDataTasksFirestore.mockResolvedValueOnce({ empty: true, docs: [] });
    await readTasksService(setTasks);
    expect(setTasks).toHaveBeenLastCalledWith([]);
  });

  it('gets permissions only when a matching user document exists and logs failures', async () => {
    const setPermission = vi.fn();
    firestore.readDataUserFirestore.mockResolvedValue({ empty: false, docs: [{ data: () => ({ permissions: { Write: true } }) }] });
    await getUserPermissionService({ email: 'a@test.es' }, setPermission);
    expect(setPermission).toHaveBeenCalledWith({ Write: true });
    firestore.readDataUserFirestore.mockResolvedValue({ empty: true, docs: [] });
    await getUserPermissionService({ email: 'none@test.es' }, setPermission);
    expect(setPermission).toHaveBeenCalledTimes(1);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    firestore.readDataUserFirestore.mockRejectedValue(new Error('offline'));
    await getUserPermissionService({ email: 'a@test.es' }, setPermission);
    expect(log).toHaveBeenCalled();
  });

  it('updates an edited task and does nothing without one', async () => {
    const edit = { id_task: 'id-1', creator: 'a@test.es', title: 'old' };
    const setEdit = vi.fn(), setTitle = vi.fn(), setContent = vi.fn(), setTasks = vi.fn(), refresh = vi.fn();
    await updateTaskService(edit, 'new title', 'new content', setEdit, setTitle, setContent, setTasks, refresh);
    expect(firestore.updateTaskFirestore).toHaveBeenCalledWith('tasks', 'id-1', { ...edit, title: 'new title', content: 'new content' });
    expect(setEdit).toHaveBeenCalledWith(null);
    expect(refresh).toHaveBeenCalledWith(setTasks);
    expect(Swal.fire).toHaveBeenCalledWith('Tarea Actualizada!', '', 'success');
    vi.clearAllMocks();
    await updateTaskService(null, 'x', 'y', setEdit, setTitle, setContent, setTasks, refresh);
    expect(firestore.updateTaskFirestore).not.toHaveBeenCalled();
    expect(Swal.fire).not.toHaveBeenCalled();
  });

  it('deletes then refreshes task state', async () => {
    const setTasks = vi.fn(), refresh = vi.fn();
    await deleteTaskService('task-1', setTasks, refresh);
    expect(firestore.deleteTaskFirestore).toHaveBeenCalledWith('tasks', 'task-1');
    expect(refresh).toHaveBeenCalledWith(setTasks);
  });
});
