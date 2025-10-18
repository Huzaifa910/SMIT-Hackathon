import { signInWithEmailAndPassword } from "firebase/auth";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import styles from "./login.module.css"

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const nevigate = useNavigate()

    let loginHandler = async () => {
        console.log(email, password)

        try {
            const userCredential = await signInWithEmailAndPassword(auth , email , password)
            const user = userCredential.user

            localStorage.setItem("uid",user.uid)
            // alert("user Login Successfully")
            nevigate("/dashboard")
        } catch (error) {
            alert(error.message)
        }

    }

return (

    <div className={styles.container}>
      <div className={styles.form}>
        <h1 className={styles.heading}>Login</h1>
        <input
          className={styles.input}
          type="email"
          required
          placeholder="Enter Email Address"
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className={styles.input}
          type="password"
          required
          placeholder="Enter Password"
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className={styles.button} onClick={loginHandler}>
          Login
        </button>
        <Link to={"/"} className={styles.link}>
          Don’t have an account? Sign up
        </Link>
      </div>
    </div>
);
}

export default Login;

