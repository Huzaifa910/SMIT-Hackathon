import { createUserWithEmailAndPassword, getAuth } from "firebase/auth";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../firebase";
import { doc, setDoc } from "firebase/firestore";
import styles from "./signup.module.css"


const Signup = () => {
    let [firstName, setFirstName] = useState("")
    let [lastName, setLastName] = useState("")
    let [email, setEmail] = useState("")
    let [password, setPassword] = useState("")

    const navigate = useNavigate()
    let signupHandler = async () => {



        // console.log("firstname: " , firstName)
        // console.log("lastname:" , lastName)
        // console.log("email:" , email)
        // console.log("pass" , password)

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password)
            const user = userCredential.user

            // save user data in db

            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                firstName,
                lastName,
                email,
                createdAt: new Date().toISOString(),
            });


            console.log(user)

            alert("user created successfully")
            navigate("/login");
        } catch (error) {
            alert(error.message)
        }

    }


    return (
         <div className={styles.container}>
      <div className={styles.form}>
        <h1 className={styles.heading}>Signup</h1>
        <input
          className={styles.input}
          type="text"
          required
          placeholder="First Name"
          onChange={(e) => setFirstName(e.target.value)}
        />
        <input
          className={styles.input}
          type="text"
          placeholder="Last Name"
          onChange={(e) => setLastName(e.target.value)}
        />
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
        <button className={styles.button} onClick={signupHandler}>
          Signup
        </button>
        <Link to={"/login"} className={styles.link}>
          Already have an account?
        </Link>
      </div>
    </div>

    );
};

export default Signup;
