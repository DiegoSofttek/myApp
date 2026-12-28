import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Button, Col, Input, Pagination, Row } from 'antd';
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
      <div style={{ paddingTop: '31px' }}>
        <h2
          style={{
            color: 'black',
            fontSize: '36px',
            lineHeight: 1.2,
            margin: '0 0 44px',
            textAlign: 'center',
          }}
        >
          Lista de Tareas
        </h2>

        <div className='tasks-container' style={{ marginLeft: '16px' }}>
        {userPermission.Write && (
          <div
            xs={24}
            md={12}
            className={`form-task-container ${editTask ? 'add-height' : ''}`}
            style={{
              flex: '0 0 675px',
              width: '675px',
              height: '480px',
              padding: '32px 48px',
              boxSizing: 'border-box',
            }}
          >
            <h2
              style={{
                fontSize: '36px',
                lineHeight: 1.2,
                margin: '0 0 44px',
                textAlign: 'center',
              }}
            >
              {editTask ? 'Editar Tarea' : 'Agregar Tarea'}
            </h2>

            <div className='field'>
              <label
                style={{
                  color: 'black',
                  fontSize: '22px',
                  fontWeight: 'bold',
                }}
              >
                Título:
              </label>
              <Input
                size='large'
                placeholder='Título'
                className='input'
                value={title}
                onChange={changeTitle}
                style={{ fontSize: '20px', height: '58px' }}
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
            flex: '0 0 1050px',
            width: '1050px',
            margin: '0 0 0 42px',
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
                style={{ height: '220px', minHeight: '220px', marginBottom: '24px' }}
              >
                <div className='task-content'>
                  <div className='task-header'>
                    <h3 style={{ fontSize: '32px' }}>{task.title}</h3>
                  </div>

                  <div className='task-description'>
                    <p style={{ fontSize: '24px', lineHeight: 1.4 }}>
                      {task.content}
                    </p>
                  </div>

                  <div className='task-footer' style={{ marginTop: '24px' }}>
                    <h4 style={{ fontSize: '22px' }}>{task.creator}</h4>
                    <h5 style={{ fontSize: '20px' }}>
                      {formatDate(convertTimestampToDate(task.created_at))}
                    </h5>
                  </div>
                </div>

                <div
                  className='task-action'
                  style={{ flex: '0 0 123px', width: '123px' }}
                >
                  {userPermission.Write && task.creator === user.email && (
                    <button
                      onClick={() => startEdit(task)}
                      className={`btn-edit ${
                        userPermission.Write && task.creator === user.email
                          ? 'border-radius'
                          : ''
                      }`}
                    >
                      <EditFilled style={{ fontSize: '24px' }}></EditFilled>
                    </button>
                  )}

                  {userPermission.Delete && (
                    <button
                      onClick={() => confirmDeleteTask(task.id_task)}
                      className={`btn-delete ${
                        userPermission.Delete ? 'border-radius' : ''
                      }`}
                    >
                      <DeleteFilled style={{ fontSize: '24px' }}></DeleteFilled>
                    </button>
                  )}
                </div>
              </div>
            ))
          ) : (
            <h4 style={{ marginTop: '1rem' }}>No hay tareas para mostrar</h4>
          )}

          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={tasks.length}
            onChange={handlePageChange}
            style={{
              marginTop: '1.5rem',
              marginLeft: '20px',
              transform: 'scale(1.5)',
              transformOrigin: 'left top',
            }}
          ></Pagination>
        </div>
      </div>
    </div>
    </div>
  );
}
