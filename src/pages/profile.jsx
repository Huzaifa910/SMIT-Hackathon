import React, { useState, useEffect, useRef } from "react";
import styles from "./profile.module.css";
import { useNavigate } from "react-router-dom";
import { getDoc, doc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { updatePassword } from "firebase/auth";
import { Plus, ArrowLeft, Loader2 } from "lucide-react";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME; // ⚠️ replace with your Cloudinary cloud name
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET ; // ⚠️ replace with unsigned preset name

const Profile = () => {
  const [userData, setUserData] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      const uid = localStorage.getItem("uid");
      if (!uid) {
        navigate("/login");
        return;
      }

      try {
        const docRef = doc(db, "users", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData({ uid, ...docSnap.data() });
        }
      } catch (error) {
        alert("Failed to load user data: " + error.message);
      }
    };

    fetchUserData();
  }, [navigate]);

  const handlePasswordChange = async () => {
    if (!newPassword) {
      alert("Please enter a new password");
      return;
    }
    try {
      await updatePassword(auth.currentUser, newPassword);
      alert("Password updated successfully!");
      setNewPassword("");
    } catch (error) {
      alert("Error updating password: " + error.message);
    }
  };

  const handlePhotoEdit = () => {
    fileInputRef.current.click(); // trigger file input
  };



  const handleFileChange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  setUploading(true);

  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", UPLOAD_PRESET);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData }
    );

    const data = await res.json();
    if (data.secure_url) {
      await updateDoc(doc(db, "users", userData.uid), { photoURL: data.secure_url });
      setUserData({ ...userData, photoURL: data.secure_url });
      alert("Profile photo updated successfully!");
    } else {
      alert("Upload failed!");
    }
  } catch (err) {
    alert("Error uploading image: " + err.message);
  } finally {
    setUploading(false);
  }
};


  const handleBack = () => navigate("/dashboard");

  if (!userData) {
    return <p className={styles.loading}>Loading profile...</p>;
  }

  return (
    <div className={styles.profileContainer}>
      <button className={styles.backButton} onClick={handleBack}>
        <ArrowLeft size={18} /> Back to Dashboard
      </button>

      <div className={styles.profileCard}>
        {/* Profile Photo */}
        <div className={styles.photoContainer}>
          <img
           src={
  userData.photoURL ||
  "https://cdn-icons-png.flaticon.com/512/149/149071.png"
}

            className={styles.profilePhoto}
          />
          <div className={styles.editIcon} onClick={handlePhotoEdit}>
            {uploading ? (
              <Loader2 className="animate-spin" size={18} />
            ) : (
              <Plus size={18} />
            )}
          </div>

          {/* Hidden file input */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileChange}
          />
        </div>

        <h2 className={styles.userName}>
          {userData.firstName} {userData.lastName}
        </h2>
        <p className={styles.userEmail}>{userData.email}</p>

        {/* Info Form */}
        <div className={styles.form}>
          <label>First Name</label>
          <input type="text" value={userData.firstName} disabled />

          <label>Last Name</label>
          <input type="text" value={userData.lastName} disabled />

          <label>Email</label>
          <input type="email" value={userData.email} disabled />

          <label>Change Password</label>
          <input
            type="password"
            placeholder="Enter new password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          <button onClick={handlePasswordChange}>Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default Profile;

