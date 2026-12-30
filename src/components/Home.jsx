import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button, Col, ConfigProvider, Input, Pagination, Row } from 'antd';
import TextArea from 'antd/es/input/TextArea';
import { DeleteFilled, EditFilled } from '@ant-design/icons';
import Swal from 'sweetalert2';
import { formatDate, convertTimestampToDate } from '../utilities/utils';
import {
  createTaskService,
  deleteTaskService,
  getUserPermissionService,
  readTasksService,
  updateTaskService,
} from '../services/taskServices';

export default function Home() {
  const { user } = useAuth();
  const [userPermission, setUserPermission] = useState({});
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editTask, setEditTask] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) navigate('/login');
  }, [user]);

  useEffect(() => {
    if (tasks.length === 0) {
      getUserPermissionService(user, setUserPermission);
      readTasksService(setTasks);
    }
  }, [tasks]);

  //Crear tarea
  const createTask = async () => {
    await createTaskService(
      title,
      content,
      user,
      setTitle,
      setContent,
      setTasks,
      readTasksService
    );
  };

  //Actualizar Tarea

  //Iniciar la edición de la tarea
  const startEdit = (task) => {
    // if(task.creator === user.email){

    //   setEditTask(task);
    //   setTitle(task.title);
    //   setContent(task.content);
    // }else{
    //   console.log('No tienes permiso de editar esta tarea');
    // }

    //console.log(task);

    setEditTask(task);
    setTitle(task.title);
    setContent(task.content);
  };

  const updateTask = async () => {
    await updateTaskService(
      editTask,
      title,
      content,
      setEditTask,
      setTitle,
      setContent,
      setTasks,
      readTasksService
    );
  };

  //Cancelar la edición de la tarea
  const cancelEdit = () => {
    setEditTask(null);
    setTitle('');
    setContent('');
  };

  //Confirma la eliminación de la tarea
  const confirmDeleteTask = (id_task) => {
    Swal.fire({
      title: '¿Quieres eliminar esta tarea?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: 'red',
      confirmButtonText: 'Eliminar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        deleteTaskService(id_task, setTasks, readTasksService);

        Swal.fire('Tarea Eliminada', '', 'success');
      }
    });
  };

  const changeTitle = (inputValue) => {
    setTitle(inputValue.target.value);
  };

  const changeContent = (inputValue) => {
    setContent(inputValue.target.value);
  };

  //Paginación
  const handlePageChange = (page, pageSize) => {
    setCurrentPage(page);
    setPageSize(pageSize);
  };

  const paginatedTasks = tasks.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div>
      <h2 style={{ color: 'black' }}>Lista de Tareas</h2>

      <div
        className='tasks-container'
        style={{
          padding: '0 16px',
          gap: '74px',
          boxSizing: 'border-box',
          alignItems: 'flex-start',
        }}
      >
        {userPermission.Write && (
          <div
            xs={24}
            md={12}
            className={`form-task-container ${editTask ? 'add-height' : ''}`}
            style={{
              width: '675px',
              minHeight: '480px',
              padding: '40px 48px',
              boxSizing: 'border-box',
              flexShrink: 0,
            }}
          >
            <h2
              style={{
                fontSize: '36px',
                lineHeight: 1.2,
                margin: '0 0 40px',
              }}
            >
              {editTask ? 'Editar Tarea' : 'Agregar Tarea'}
            </h2>

            <div className='field'>
              <label
                style={{
                  color: 'black',
                  fontWeight: 'bold',
                  fontSize: '22px',
                }}
              >
                Título:
              </label>
              <Input
                size='large'
                placeholder='Título'
                className='input'
                style={{ height: '59px', fontSize: '20px' }}
                value={title}
                onChange={changeTitle}
              ></Input>
            </div>

            <TextArea
              placeholder='Descripción de la tarea...'
              style={{ marginTop: '24px', height: '151px', fontSize: '20px' }}
              className='input text-area'
              value={content}
              onChange={changeContent}
            ></TextArea>

            <Button
              color='purple'
              variant='solid'
              style={{
                marginTop: '32px',
                display: 'inline-block',
                width: '100%',
                height: '48px',
                fontSize: '20px',
                fontWeight: 'bold',
              }}
              onClick={editTask ? updateTask : createTask}
              disabled={!title || !content}
            >
              {editTask ? 'Actualizar' : 'Agregar'}
            </Button>
            {editTask && (
              <Button
                color='red'
                variant='solid'
                style={{
                  marginTop: '0.5rem',
                  display: 'inline-block',
                  width: '100%',
                  fontWeight: 'bold',
                }}
                onClick={cancelEdit}
              >
                Cancelar
              </Button>
            )}
          </div>
        )}

        <div
          xs={24}
          md={userPermission.Writer ? 12 : 24}
          className={`list-tasks-container ${
            userPermission === 'read' || userPermission === 'delete'
              ? 'read-delete'
              : ''
          }`}
          style={{
            width: '1050px',
            margin: 0,
            flexShrink: 0,
          }}
        >
          {/* {tasks.length > 0 &&
                <ul>
                  {tasks.map((task, index) => (
                    <li key={index}>{JSON.stringify(task)}</li>
                  ))}
                </ul>
              } */}

          {paginatedTasks.length > 0 ? (
            paginatedTasks.map((task, index) => (
              <div
                className='task-container'
                key={index}
                style={{
                  height: '220px',
                  minHeight: '220px',
                  margin: '0 0 24px',
                }}
              >
                <div
                  className='task-content'
                  style={{
                    width: '88%',
                    flex: '0 0 88%',
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    className='task-header'
                    style={{ margin: '0 24px' }}
                  >
                    <h3
                      style={{
                        margin: '32px 0 16px',
                        fontSize: '32px',
                        lineHeight: 1.2,
                      }}
                    >
                      {task.title}
                    </h3>
                  </div>

                  <div className='task-description'>
                    <p
                      style={{
                        margin: '16px 24px',
                        fontSize: '22px',
                        lineHeight: 1.3,
                      }}
                    >
                      {task.content}
                    </p>
                  </div>

                  <div
                    className='task-footer'
                    style={{ margin: '20px 24px' }}
                  >
                    <h4 style={{ fontSize: '22px' }}>{task.creator}</h4>
                    <h5 style={{ fontSize: '18px' }}>
                      {formatDate(convertTimestampToDate(task.created_at))}
                    </h5>
                  </div>
                </div>

                <div
                  className='task-action'
                  style={{ width: '12%', flex: '0 0 12%' }}
                >
                  {userPermission.Write && task.creator === user.email && (
                    <button
                      onClick={() => startEdit(task)}
                      className={`btn-edit ${
                        userPermission.Write && task.creator === user.email
                          ? 'border-radius'
                          : ''
                      }`}
                      style={{ flex: 1, width: '100%', padding: 0 }}
                    >
                      <EditFilled></EditFilled>
                    </button>
                  )}

                  {userPermission.Delete && (
                    <button
                      onClick={() => confirmDeleteTask(task.id_task)}
                      className={`btn-delete ${
                        userPermission.Delete ? 'border-radius' : ''
                      }`}
                      style={{ flex: 1, width: '100%', padding: 0 }}
                    >
                      <DeleteFilled></DeleteFilled>
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <h4 style={{ marginTop: '1rem' }}>No hay tareas para mostrar</h4>
          )}

          <ConfigProvider
            theme={{
              token: { fontSize: 20 },
              components: { Pagination: { itemSize: 48 } },
            }}
          >
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={tasks.length}
              onChange={handlePageChange}
              style={{ marginTop: '1.5rem', textAlign: 'center' }}
            ></Pagination>
          </ConfigProvider>
        </div>
      </div>
    </div>
  );
}
