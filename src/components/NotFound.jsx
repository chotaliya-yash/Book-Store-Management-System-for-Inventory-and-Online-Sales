import React from 'react'
import { useNavigate } from 'react-router-dom'

const NotFound = () => {
    const navigate = useNavigate();
  return (
    <div>
      <h2>404 Page not Found</h2>
      <br />
      <button onClick={()=> navigate('/')} className='btn btn-warning align-items-center '> Go To Home Page</button>
    </div>
  )
}

export default NotFound
