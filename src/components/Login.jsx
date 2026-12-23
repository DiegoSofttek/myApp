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
    <div
      className='auth-container'
      style={{ width: '1500px', height: '750px', margin: '101px auto 0' }}
    >
      {/* {JSON.stringify(user)} */}
      {/* {JSON.stringify(user.providerData[0].uid)} */}
      
      <Row style={{ width: '100%', height: '100%' }}>
        <Col xs={24} md={12} className='img-auth-container' style={{ height: '100%' }}>
          <img
            src='login.jpg'
            className='img-auth'
            alt='image auth'
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          ></img>
        </Col>

        <Col
          xs={24}
          md={12}
          className='auth-fields'
          style={{ margin: '96px 72px', paddingBottom: '48px' }}
        >
          <h2 style={{ fontSize: '32px', lineHeight: '48px', marginBottom: '124px' }}>
            Inicía Sesión
          </h2>

          {error && <p className='error'>{error}</p>}
          
          <Row gutter={[24, 28]}>
            <Col xs={24}>
                <label style={{ fontSize: '21px', lineHeight: '24px' }}>Email:</label>
                <Input
                    size='large'
                    type="email"
                    placeholder="Email"
                    value={userName}
                    onChange={changeUserName}
                    className='input'
                    style={{ height: '60px', fontSize: '24px' }}
                >
                </Input>
            </Col>

            <Col xs={24}>
                <label style={{ fontSize: '21px', lineHeight: '24px' }}>Password:</label>
                <Input.Password
                    size='large'
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={changePassword}
                    className='input'
                    style={{ height: '60px', fontSize: '24px' }}
                    styles={{ input: { fontSize: '24px' } }}
                >
                </Input.Password>
            </Col>
          </Row>

          <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'end', marginTop: '50px'}}>
            <Button 
              onClick={login} 
              color='purple' 
              variant='solid' 
              style={{fontWeight: 'bold', height: '48px', padding: '0 22px', fontSize: '21px'}}
              disabled={!userName || !password}
            >Log In</Button>
          </div>
        </Col>
      </Row>
    </div>
  )
}
