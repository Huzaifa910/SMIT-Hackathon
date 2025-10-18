import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import AuthRoute from './authRoute'

const PrivateRoute = () => {
  return localStorage.getItem("uid") ? <Outlet/> : <AuthRoute />
  
}

export default PrivateRoute
