import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../config/firestoreCalls', () => ({
  createTaksFirestore: vi.fn(),
  deleteTaskFirestore: vi.fn(),
  readDataTasksFirestore: vi.fn(),
  readDataUserFirestore: vi.fn(),
  updateTaskFirestore: vi.fn(),
}));

vi.mock('sweetalert2', () => ({
  default: { fire: vi.fn() },
}));

import Swal from 'sweetalert2';
import {
  createTaksFirestore,
  deleteTaskFirestore,
  readDataTasksFirestore,
  readDataUserFirestore,
  updateTaskFirestore,
} from '../config/firestoreCalls';
import {
  createTaskService,
  deleteTaskService,
  getUserPermissionService,
  readTasksService,
  updateTaskService,
} from './taskServices';

const originalEnv = { ...process.env };

describe('services de tâches', () => {
  beforeEach(() => {
    process.env = { ...originalEnv, TEST_API_KEY: 'test-mock-key' };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.clearAllMocks();
    process.env = originalEnv;
  });

  it.each([
    ['   ', 'contenu'],
    ['titre', '   '],
  ])('refuse de créer une tâche lorsque title ou content est vide', async (title, content) => {
    const setTitle = vi.fn();
    const setContent = vi.fn();
    const setTasks = vi.fn();
    const refreshTasks = vi.fn();

    await createTaskService(
      title,
      content,
      { email: 'user@example.test' },
      setTitle,
      setContent,
      setTasks,
      refreshTasks,
    );

    expect(Swal.fire).toHaveBeenCalledWith(
      'Error',
      'El título y el contenido no pueden estar vacíos',
      'error',
    );
    expect(createTaksFirestore).not.toHaveBeenCalled();
    expect(setTitle).not.toHaveBeenCalled();
    expect(setContent).not.toHaveBeenCalled();
    expect(refreshTasks).not.toHaveBeenCalled();
  });

  it('charge les tâches disponibles dans l’état', async () => {
    readDataTasksFirestore.mockResolvedValue({
      empty: false,
      docs: [{ data: () => ({ id_task: 'task-1' }) }, { data: () => ({ id_task: 'task-2' }) }],
    });
    const setTasks = vi.fn();

    await readTasksService(setTasks);

    expect(readDataTasksFirestore).toHaveBeenCalledWith('tasks', 'created_at');
    expect(setTasks).toHaveBeenCalledWith([{ id_task: 'task-1' }, { id_task: 'task-2' }]);
  });

  it('vide les tâches lorsque Firestore ne retourne aucun document', async () => {
    readDataTasksFirestore.mockResolvedValue({ empty: true, docs: [] });
    const setTasks = vi.fn();

    await readTasksService(setTasks);

    expect(setTasks).toHaveBeenCalledWith([]);
  });

  it('transmet les permissions du document utilisateur à l’état', async () => {
    const permissions = { Read: true, Write: false };
    readDataUserFirestore.mockResolvedValue({
      empty: false,
      docs: [{ data: () => ({ permissions }) }],
    });
    const setUserPermission = vi.fn();

    await getUserPermissionService({ email: 'user@example.test' }, setUserPermission);

    expect(readDataUserFirestore).toHaveBeenCalledWith('users', 'email', 'user@example.test');
    expect(setUserPermission).toHaveBeenCalledWith(permissions);
  });

  it('ne modifie pas les permissions lorsqu’aucun utilisateur n’existe', async () => {
    readDataUserFirestore.mockResolvedValue({ empty: true, docs: [] });
    const setUserPermission = vi.fn();
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await getUserPermissionService({ email: 'missing@example.test' }, setUserPermission);

    expect(setUserPermission).not.toHaveBeenCalled();
    expect(consoleSpy).toHaveBeenCalledWith('No existe documento');
  });

  it('journalise une erreur de lecture des permissions sans la propager', async () => {
    const error = new Error('Firestore indisponible');
    readDataUserFirestore.mockRejectedValue(error);
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    await expect(getUserPermissionService({ email: 'user@example.test' }, vi.fn())).resolves.toBeUndefined();

    expect(consoleSpy).toHaveBeenCalledWith(error);
  });

  it('crée une tâche, réinitialise le formulaire et actualise la liste', async () => {
    createTaksFirestore.mockResolvedValue(undefined);
    const setTitle = vi.fn();
    const setContent = vi.fn();
    const setTasks = vi.fn();
    const refreshTasks = vi.fn().mockResolvedValue(undefined);

    await createTaskService(
      'Titre',
      'Contenu',
      { email: 'user@example.test' },
      setTitle,
      setContent,
      setTasks,
      refreshTasks,
    );

    expect(createTaksFirestore).toHaveBeenCalledWith(
      'tasks',
      expect.objectContaining({
        title: 'Titre',
        content: 'Contenu',
        creator: 'user@example.test',
        created_at: expect.any(Date),
      }),
    );
    expect(setTitle).toHaveBeenCalledWith('');
    expect(setContent).toHaveBeenCalledWith('');
    expect(refreshTasks).toHaveBeenCalledWith(setTasks);
    expect(Swal.fire).toHaveBeenCalledWith('Tarea Agregada', '', 'success');
  });

  it('met à jour la tâche Firebase correspondante et réinitialise le mode édition', async () => {
    updateTaskFirestore.mockResolvedValue(undefined);
    const task = { id_task: 'task-42', title: 'Ancien', content: 'Ancien contenu', creator: 'user@example.test' };
    const setEditTask = vi.fn();
    const setTitle = vi.fn();
    const setContent = vi.fn();
    const setTasks = vi.fn();
    const refreshTasks = vi.fn();

    await updateTaskService(task, 'Nouveau titre', 'Nouveau contenu', setEditTask, setTitle, setContent, setTasks, refreshTasks);

    expect(updateTaskFirestore).toHaveBeenCalledWith('tasks', 'task-42', {
      ...task,
      title: 'Nouveau titre',
      content: 'Nouveau contenu',
    });
    expect(setEditTask).toHaveBeenCalledWith(null);
    expect(setTitle).toHaveBeenCalledWith('');
    expect(setContent).toHaveBeenCalledWith('');
    expect(refreshTasks).toHaveBeenCalledWith(setTasks);
    expect(Swal.fire).toHaveBeenCalledWith('Tarea Actualizada!', '', 'success');
  });

  it('ne met pas à jour Firebase sans tâche en cours d’édition', async () => {
    await updateTaskService(null, 'Titre', 'Contenu', vi.fn(), vi.fn(), vi.fn(), vi.fn(), vi.fn());

    expect(updateTaskFirestore).not.toHaveBeenCalled();
    expect(Swal.fire).not.toHaveBeenCalled();
  });

  it('supprime la tâche Firebase correspondante puis actualise la liste', async () => {
    deleteTaskFirestore.mockResolvedValue(undefined);
    const setTasks = vi.fn();
    const refreshTasks = vi.fn();

    await deleteTaskService('task-7', setTasks, refreshTasks);

    expect(deleteTaskFirestore).toHaveBeenCalledWith('tasks', 'task-7');
    expect(refreshTasks).toHaveBeenCalledWith(setTasks);
  });
});
