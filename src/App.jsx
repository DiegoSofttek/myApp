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
      <style>{`
        #root > div:first-child {
          box-sizing: border-box;
          height: 80px;
          padding: 16px 20px;
        }

        #root > div:first-child .ant-row {
          height: 48px;
          align-items: center;
        }

        #root > div:first-child .title {
          font-size: 44px;
          line-height: 48px;
        }

        #root > div:first-child h2 {
          font-size: 30px;
          line-height: 36px;
        }

        #root > div:first-child .ant-btn {
          height: 48px;
          padding: 0 24px;
          font-size: 20px;
        }

        .card {
          margin-top: 63px;
        }

        .card > h2 {
          font-size: 36px;
          line-height: 43px;
        }

        .tasks-container {
          margin-top: 44px;
        }

        .form-task-container {
          box-sizing: border-box;
          min-height: 480px;
          padding-top: 32px;
          padding-bottom: 32px;
        }

        .form-task-container > h2 {
          font-size: 36px;
          line-height: 43px;
          margin-bottom: 48px;
        }

        .form-task-container .field {
          align-items: center;
        }

        .form-task-container .field input {
          height: 58px;
          font-size: 22px;
        }

        .form-task-container textarea {
          min-height: 150px;
          font-size: 20px;
        }

        .form-task-container > button {
          height: 48px;
          margin-top: 36px;
          font-size: 20px;
        }

        .task-container {
          height: 220px;
          overflow: hidden;
        }
      `}</style>

      <BrowserRouter>
        <AuthProvider>
          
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