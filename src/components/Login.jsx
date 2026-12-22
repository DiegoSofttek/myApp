import { Button, Col, Input, Row } from 'antd'
import React, { useEffect, useState } from 'react'
import { signInUser } from '../config/authCall';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Login() {

    const {user} = useAuth();
    const navigate = useNavigate();

    const [userName, setUserName] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const changeUserName = (inputValue) => {
      setUserName(inputValue.target.value);
    }

    const changePassword = (inputValue) => {
      setPassword(inputValue.target.value);
    }

    useEffect(() => {
      if(user){
        navigate('/home');
      }
    }, [user]);

    //Nos puede funcionar cuando la función signInUser es asincrona
    // const login = async () => {
    //   // console.log(userName);
    //   // console.log(password);
    //   try {
    //       await signInUser(userName, password);
    //       navigate('/home');
    //   } catch (error) {
    //       console.error('Error during login:', error);
    //   }
    // }

    const login = async() => {
      try{
        await signInUser(userName, password);
      }catch(error){
        setError('Error al iniciar sesión');
      }
    }

  return (
    <div className='auth-container'>
      <style>{`
        @media (min-width: 1200px) {
          #root > div:first-child {
            height: 83px;
            min-height: 83px;
            padding: 15px;
            box-sizing: border-box;
          }

          #root > div:first-child .title {
            font-size: 45px;
            line-height: 50px;
          }

          #root > div:first-child .ant-btn {
            height: 48px;
            padding: 0 22.5px;
            font-size: 21px;
          }

          #root > div:first-child .ant-btn + .ant-btn {
            margin-left: 24px;
          }

          .auth-container {
            width: 1500px !important;
            height: 750px !important;
            margin: 96px auto 0 !important;
          }

          .auth-container > .ant-row {
            width: 100%;
            height: 100%;
          }

          .img-auth-container {
            height: 750px !important;
          }

          .img-auth {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .auth-fields {
            margin: 96px 72px !important;
            padding: 0 0 48px !important;
          }

          .auth-fields h2 {
            margin-bottom: 120px !important;
            font-size: 32px;
            line-height: 48px;
          }

          .auth-fields label {
            font-size: 21px;
          }

          .auth-fields .ant-input-lg,
          .auth-fields .ant-input-affix-wrapper-lg {
            min-height: 60px;
            padding: 11px 16.5px;
            font-size: 24px;
          }

          .auth-fields .ant-input-affix-wrapper-lg .ant-input {
            font-size: 24px;
          }

          .auth-fields .ant-btn {
            height: 48px;
            padding: 0 22.5px;
            font-size: 21px;
          }
        }
      `}</style>
      {/* {JSON.stringify(user)} */}
      {/* {JSON.stringify(user.providerData[0].uid)} */}
      
      <Row>
        <Col xs={24} md={12} className='img-auth-container'>
          <img src='login.jpg' className='img-auth' alt='image auth'></img>
        </Col>

        <Col xs={24} md={12} className='auth-fields'>
          <h2>Inicía Sesión</h2>

          {error && <p className='error'>{error}</p>}
          
          <Row gutter={[24, 24]}>
            <Col xs={24}>
                <label>Email:</label>
                <Input
                    size='large'
                    type="email"
                    placeholder="Email"
                    value={userName}
                    onChange={changeUserName}
                    className='input'
                >
                </Input>
            </Col>

            <Col xs={24}>
                <label>Password:</label>
                <Input.Password
                    size='large'
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={changePassword}
                    className='input'
                >
                </Input.Password>
            </Col>
          </Row>

          <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'end', marginTop: '3rem'}}>
            <Button 
              onClick={login} 
              color='purple' 
              variant='solid' 
              style={{fontWeight: 'bold'}}
              disabled={!userName || !password}
            >Log In</Button>
          </div>
        </Col>
      </Row>
    </div>
  )
}
