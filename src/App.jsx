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
          
          <Navbar></Navbar>

          <style>{`
            @media (min-width: 1100px) {
              .tasks-container {
                box-sizing: border-box;
                width: 100%;
                padding: 0 16px;
                gap: 62px;
              }

              .form-task-container {
                box-sizing: border-box;
                flex: 0 0 675px;
                width: 675px;
                min-height: 480px;
                padding: 32px 48px;
              }

              .form-task-container h2 {
                margin: 0 0 48px;
                font-size: 36px;
                line-height: 44px;
              }

              .form-task-container .field {
                gap: 24px;
              }

              .form-task-container .field label {
                font-size: 24px;
              }

              .form-task-container .input {
                height: 60px;
                font-size: 20px;
              }

              .form-task-container textarea {
                min-height: 150px;
                margin-top: 24px;
                font-size: 20px;
              }

              .form-task-container > button {
                height: 48px;
                margin-top: 36px;
                font-size: 20px;
              }

              .list-tasks-container {
                flex: 0 0 1050px;
                width: 1050px;
                margin: 0;
              }
            }
          `}</style>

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