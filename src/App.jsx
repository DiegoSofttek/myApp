import { useState } from 'react'
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Login from './components/Login'
import Register from './components/Register'
import { AuthProvider } from './hooks/useAuth'
import { ProtectedRoute } from './components/ProtectedRoute'
import { PublicRoute } from './components/PublicRoute'
import { RedirectRoute } from './components/RedirectRoute'
import Home from './components/Home'
import Navbar from './components/Navbar';

function App() {
  return (
    <>
      <BrowserRouter>
        <AuthProvider>
          <style>{`
            .tasks-container {
              margin: 111px 0 0;
              gap: 62px;
              align-items: flex-start;
            }

            .form-task-container {
              flex: 0 0 675px;
              width: 675px;
              height: 480px;
              padding: 24px 48px;
            }

            .form-task-container h2 {
              margin-bottom: 48px;
              font-size: 36px;
              line-height: 54px;
            }

            .form-task-container .field {
              height: 60px;
              gap: 24px;
              font-size: 24px;
            }

            .form-task-container .input {
              height: 60px;
              font-size: 24px;
            }

            .form-task-container textarea {
              height: 150px;
              margin-top: 24px;
              font-size: 20px;
            }

            .form-task-container button {
              height: 48px;
              margin-top: 36px;
              font-size: 21px;
            }

            .list-tasks-container {
              flex: 0 0 1050px;
              width: 1050px;
              margin: 0;
            }

            .list-tasks-container .task-container {
              width: 100%;
            }

            .list-tasks-container .task-content {
              flex: 1;
              width: auto;
            }

            .list-tasks-container .task-action {
              flex: 0 0 123px;
              width: 123px;
            }

            .list-tasks-container .task-action button {
              padding: 0 48px;
            }
          `}</style>
          
          <Navbar></Navbar>

          <div className='card'>
            <Routes>

              {/* Redireccion automática según estado del usuario */}
              <Route path='/' element={<RedirectRoute />} />

              <Route
                path='/login'
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              
              <Route
                path='/register'
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />

              <Route
                path='/home'
                element={<ProtectedRoute><Home></Home></ProtectedRoute>}
              >
              </Route>

            </Routes>
          </div>
        </AuthProvider>
      </BrowserRouter>
    </>
  )
}

export default App