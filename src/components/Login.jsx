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
        @media (min-width: 1600px) {
          #root > div:first-child {
            min-height: 82px;
            padding: 15px;
            box-sizing: border-box;
          }

          #root > div:first-child .title {
            position: relative;
            top: 13px;
            font-size: 44px;
            line-height: 52px;
          }

          #root > div:first-child .ant-btn {
            height: 48px;
            padding: 0;
            font-size: 21px;
          }

          #root > div:first-child .ant-btn:first-child {
            width: 148px;
          }

          #root > div:first-child .ant-btn + .ant-btn {
            width: 110px;
            margin-left: 24px;
          }

          .card {
            margin: 48px;
          }

          .auth-container {
            width: 1500px;
            height: 750px;
            margin: 96px auto 0;
          }

          .auth-container .auth-fields {
            margin: 96px 72px;
            padding-bottom: 48px;
          }

          .auth-container .auth-fields h2 {
            margin-bottom: 120px;
            font-size: 32px;
            line-height: 48px;
          }

          .auth-container .auth-fields label {
            font-size: 21px;
          }

          .auth-container .ant-row {
            row-gap: 24px;
          }

          .auth-container .ant-input-lg,
          .auth-container .ant-input-affix-wrapper-lg {
            min-height: 60px;
            padding: 11px 17px;
            font-size: 24px;
          }

          .auth-container .ant-input-password-icon {
            font-size: 24px;
          }

          .auth-container .auth-fields > div:last-child {
            margin-top: 48px !important;
          }

          .auth-container .auth-fields > div:last-child .ant-btn {
            height: 48px;
            padding: 0 23px;
            font-size: 21px;
          }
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
          
          <Row gutter={[16, 16]}>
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

          <div style={{display: 'flex', flexDirection: 'row', justifyContent: 'end', marginTop: '2rem'}}>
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
    </>
  )
}
