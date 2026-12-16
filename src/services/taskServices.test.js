import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const firestoreMediator = vi.hoisted(() => ({
  createTaksFirestore: vi.fn(),
  deleteTaskFirestore: vi.fn(),
  readDataTasksFirestore: vi.fn(),
  readDataUserFirestore: vi.fn(),
  updateTaskFirestore: vi.fn(),
}));

const swalMediator = vi.hoisted(() => ({ fire: vi.fn() }));

vi.mock('../config/firestoreCalls', () => firestoreMediator);
vi.mock('sweetalert2', () => ({ default: swalMediator }));

import {
  createTaskService,
  deleteTaskService,
  getUserPermissionService,
  readTasksService,
  updateTaskService,
} from './taskServices';

describe('servicios de tareas', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv, TEST_API_KEY: 'test-mock-key' };
    vi.clearAllMocks();
  });

  afterEach(() => {
    process.env = originalEnv;
    vi.restoreAllMocks();
  });

  it.each([
    ['   ', 'Contenido válido'],
    ['Título válido', '   '],
  ])('rechaza la creación cuando un campo obligatorio está vacío', async (title, content) => {
    await createTaskService(title, content, { email: 'user@example.com' }, vi.fn(), vi.fn(), vi.fn(), vi.fn());

    expect(swalMediator.fire).toHaveBeenCalledWith('Error', 'El título y el contenido no pueden estar vacíos', 'error');
    expect(firestoreMediator.createTaksFirestore).not.toHaveBeenCalled();
  });

  it('crea una tarea, limpia el formulario y refresca la lista', async () => {
    const setTitle = vi.fn();
    const setContent = vi.fn();
    const setTasks = vi.fn();
    const refreshTasks = vi.fn().mockResolvedValue();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2024-01-02T03:04:05.000Z'));

    await createTaskService('Título', 'Contenido', { email: 'user@example.com' }, setTitle, setContent, setTasks, refreshTasks);

    expect(firestoreMediator.createTaksFirestore).toHaveBeenCalledWith('tasks', {
      title: 'Título',
      content: 'Contenido',
      creator: 'user@example.com',
      created_at: new Date('2024-01-02T03:04:05.000Z'),
    });
    expect(setTitle).toHaveBeenCalledWith('');
    expect(setContent).toHaveBeenCalledWith('');
    expect(refreshTasks).toHaveBeenCalledWith(setTasks);
    expect(swalMediator.fire).toHaveBeenCalledWith('Tarea Agregada', '', 'success');
    vi.useRealTimers();
  });

  it('actualiza una tarea existente mediante Firebase y refresca la lista', async () => {
    const task = { id_task: 'task-1', title: 'Anterior', content: 'Contenido anterior', creator: 'user@example.com' };
    const setEditTask = vi.fn();
    const setTitle = vi.fn();
    const setContent = vi.fn();
    const setTasks = vi.fn();
    const refreshTasks = vi.fn();

    await updateTaskService(task, 'Nuevo título', 'Nuevo contenido', setEditTask, setTitle, setContent, setTasks, refreshTasks);

    expect(firestoreMediator.updateTaskFirestore).toHaveBeenCalledWith('tasks', 'task-1', {
      ...task,
      title: 'Nuevo título',
      content: 'Nuevo contenido',
    });
    expect(setEditTask).toHaveBeenCalledWith(null);
    expect(setTitle).toHaveBeenCalledWith('');
    expect(setContent).toHaveBeenCalledWith('');
    expect(refreshTasks).toHaveBeenCalledWith(setTasks);
    expect(swalMediator.fire).toHaveBeenCalledWith('Tarea Actualizada!', '', 'success');
  });

  it('no actualiza cuando no hay tarea en edición', async () => {
    await updateTaskService(null, 'Título', 'Contenido', vi.fn(), vi.fn(), vi.fn(), vi.fn(), vi.fn());

    expect(firestoreMediator.updateTaskFirestore).not.toHaveBeenCalled();
  });

  it('elimina la tarea mediante Firebase y refresca la lista', async () => {
    const setTasks = vi.fn();
    const refreshTasks = vi.fn();

    await deleteTaskService('task-1', setTasks, refreshTasks);

    expect(firestoreMediator.deleteTaskFirestore).toHaveBeenCalledWith('tasks', 'task-1');
    expect(refreshTasks).toHaveBeenCalledWith(setTasks);
  });

  it('obtiene y asigna los permisos del usuario desde el mediador de Firestore', async () => {
    const setUserPermission = vi.fn();
    const permissions = { Read: true, Write: false };
    firestoreMediator.readDataUserFirestore.mockResolvedValue({
      empty: false,
      docs: [{ data: () => ({ permissions }) }],
    });

    await getUserPermissionService({ email: 'user@example.com' }, setUserPermission);

    expect(firestoreMediator.readDataUserFirestore).toHaveBeenCalledWith('users', 'email', 'user@example.com');
    expect(setUserPermission).toHaveBeenCalledWith(permissions);
  });

  it('no asigna permisos cuando no existe el usuario', async () => {
    const setUserPermission = vi.fn();
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    firestoreMediator.readDataUserFirestore.mockResolvedValue({ empty: true, docs: [] });

    await getUserPermissionService({ email: 'missing@example.com' }, setUserPermission);

    expect(setUserPermission).not.toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledWith('No existe documento');
  });

  it('registra el error cuando falla la consulta de permisos', async () => {
    const error = new Error('Firestore no disponible');
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    firestoreMediator.readDataUserFirestore.mockRejectedValue(error);

    await getUserPermissionService({ email: 'user@example.com' }, vi.fn());

    expect(logSpy).toHaveBeenCalledWith(error);
  });

  it('carga tareas desde el mediador de Firestore', async () => {
    const setTasks = vi.fn();
    const tasks = [{ id_task: 'task-1' }, { id_task: 'task-2' }];
    firestoreMediator.readDataTasksFirestore.mockResolvedValue({
      empty: false,
      docs: tasks.map((task) => ({ data: () => task })),
    });

    await readTasksService(setTasks);

    expect(firestoreMediator.readDataTasksFirestore).toHaveBeenCalledWith('tasks', 'created_at');
    expect(setTasks).toHaveBeenCalledWith(tasks);
  });

  it('vacía las tareas cuando Firestore no devuelve documentos', async () => {
    const setTasks = vi.fn();
    firestoreMediator.readDataTasksFirestore.mockResolvedValue({ empty: true, docs: [] });

    await readTasksService(setTasks);

    expect(setTasks).toHaveBeenCalledWith([]);
  });
});
