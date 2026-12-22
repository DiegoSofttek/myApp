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
            @media (min-width: 768px) {
              .card .auth-container {
                width: 1500px;
                max-width: calc(100vw - 64px);
                height: 750px;
                margin: 98px auto 0;
              }

              .card .auth-container .img-auth-container {
                height: 750px;
              }

              .card .auth-container .auth-fields {
                margin: 96px 72px;
                padding-bottom: 48px;
              }

              .card .auth-fields h2 {
                font-size: 32px;
                line-height: 48px;
                margin-bottom: 120px;
              }

              .card .auth-fields .ant-row {
                row-gap: 24px;
                font-size: 21px;
                line-height: 24px;
              }

              .card .auth-fields .ant-row > .ant-col {
                min-height: 92px;
              }

              .card .auth-fields .input {
                margin-top: 6px;
                font-size: 24px;
              }

              .card .auth-fields .ant-input.input,
              .card .auth-fields .ant-input-affix-wrapper.input {
                height: 60px;
                padding: 11px 16px;
              }

              .card .auth-fields .ant-input-affix-wrapper.input .ant-input {
                height: 36px;
                font-size: 24px;
              }

              .card .auth-fields .ant-input-password-icon {
                font-size: 24px;
              }

              .card .auth-fields > div:last-child {
                margin-top: 48px;
              }

              .card .auth-fields > div:last-child .ant-btn {
                height: 48px;
                padding: 0 24px;
                font-size: 21px;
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