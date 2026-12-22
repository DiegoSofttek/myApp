import { Button, Col, Input, Row } from 'antd'
import React, { useEffect, useState } from 'react'
import { signInUser } from '../config/authCall';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export default function Login() {

    const {user} = useAuth();
    const navigate = useNavigate();

    const [userName, setUserName] = useState('diegoa.cruz@softtek.com');
    const [password, setPassword] = useState('123456');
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
    <>
      <style>{`
        #root > div:first-child {
          padding: 15px !important;
        }

        .title {
          font-size: 45px !important;
          line-height: 50px !important;
        }

        #root > div:first-child button {
          height: 48px !important;
          padding: 0 23px !important;
          font-size: 21px !important;
        }

        #root > div:first-child button + button {
          margin-left: 24px !important;
        }

        .auth-container {
          width: 1500px !important;
          height: 750px !important;
          margin: 96px auto 0 !important;
          transform: translate(1px, 3px);
        }

        .img-auth-container,
        .img-auth {
          height: 750px !important;
        }

        .auth-fields {
          margin: 96px 72px !important;
          padding-bottom: 48px !important;
        }

        .auth-fields h2 {
          margin-bottom: 125px !important;
          font-size: 32px !important;
          line-height: 48px !important;
        }

        .auth-fields label {
          font-size: 21px !important;
          line-height: 24px !important;
        }

        .auth-fields .input.ant-input,
        .auth-fields .input.ant-input-affix-wrapper {
          height: 60px !important;
          padding: 11px 16px !important;
          font-size: 24px !important;
        }

        .auth-fields .ant-input-password-icon {
          font-size: 24px !important;
        }
      `}</style>
      <div className='auth-container'>
      {/* {JSON.stringify(user)} */}
      {/* {JSON.stringify(user.providerData[0].uid)} */}
      
      <Row>
        <Col xs={24} md={12} className='img-auth-container'>
          <img src='login.jpg' className='img-auth' alt='image auth'></img>
        </Col>

        <Col xs={24} md={12} className='auth-fields'>
          <h2>Inicía Sesión</h2>

          {error && <p className='error'>{error}</p>}
          
          <Row gutter={[24, 30]}>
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

          <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'end', marginTop: '47px'}}>
            <Button 
              onClick={login} 
              color='purple' 
              variant='solid' 
              style={{fontWeight: 'bold', height: '48px', padding: '0 23px', fontSize: '21px'}}
              disabled={!userName || !password}
            >Log In</Button>
          </div>
        </Col>
      </Row>
      </div>
    </>
  )
}
