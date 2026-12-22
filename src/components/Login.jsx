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
      style={{
        width: 'calc(100% - 64px)',
        maxWidth: '1500px',
        height: '750px',
        margin: '96px auto 0',
      }}
    >
      {/* {JSON.stringify(user)} */}
      {/* {JSON.stringify(user.providerData[0].uid)} */}
      
      <Row style={{ width: '1500px' }}>
        <Col
          xs={24}
          md={12}
          className='img-auth-container'
          style={{ flex: '0 0 751px', maxWidth: '751px' }}
        >
          <img src='login.jpg' className='img-auth' alt='image auth'></img>
        </Col>

        <Col
          xs={24}
          md={12}
          className='auth-fields'
          style={{
            flex: '0 0 750px',
            maxWidth: '750px',
            margin: '108px 72px 0',
            paddingBottom: '32px',
          }}
        >
          <h2 style={{ fontSize: '32px', lineHeight: '38px', marginBottom: '125px' }}>
            Inicía Sesión
          </h2>

          {error && <p className='error'>{error}</p>}
          
          <Row gutter={[16, 33]}>
            <Col xs={24}>
                <label style={{ fontSize: '20px' }}>Email:</label>
                <Input
                    size='large'
                    type="email"
                    placeholder="Email"
                    value={userName}
                    onChange={changeUserName}
                    className='input'
                    style={{ height: '59px', fontSize: '20px' }}
                >
                </Input>
            </Col>

            <Col xs={24}>
                <label style={{ fontSize: '20px' }}>Password:</label>
                <Input.Password
                    size='large'
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={changePassword}
                    className='input'
                    style={{ height: '59px', fontSize: '20px' }}
                >
                </Input.Password>
            </Col>
          </Row>

          <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'end', marginTop: '48px'}}>
            <Button 
              onClick={login} 
              color='purple' 
              variant='solid' 
              style={{fontWeight: 'bold', height: '48px', padding: '0 24px', fontSize: '20px'}}
              disabled={!userName || !password}
            >Log In</Button>
          </div>
        </Col>
      </Row>
    </div>
  )
}
