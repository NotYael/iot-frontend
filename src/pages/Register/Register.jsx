import "./Register.css";
import { useState } from "react";
import axios from "axios";
import bcrypt from "bcryptjs";
import { Link } from "react-router-dom";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [rfid, setRfid] = useState("");
  const [message, setMessage] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    const allFieldsFilled = await checkAllFields();
    if (!allFieldsFilled) return;

    const emailValid = await isValidEmail(email);
    if (!emailValid) return;

    const passwordMatch = await checkPassword();
    if (!passwordMatch) return;

    const emailNotTaken = await checkEmailTaken();
    if (!emailNotTaken) return;

    const rfidNotTaken = await checkRfidTaken();
    if (!rfidNotTaken) return;

    const passwordHashed = await hashPassword(password);

    try {
      const response = await axios.post(
        `${process.env.REACT_APP_BACKEND_API_URL}/add_user`,
        {
          name: name,
          email: email,
          password: passwordHashed,
          rfid: rfid,
          balance: 0,
          permission: 0,
        }
      );
      if (response.status === 200) {
        setMessage("User registered successfully!");
        setTimeout(() => {
          setMessage("");
        }, 3000);
      } else {
        setMessage("Error registering user!");
        setTimeout(() => {
          setMessage("");
        }, 3000);
      }
    } catch (error) {
      console.error("Error registering user:", error);
      setMessage("Error registering user!");
      setTimeout(() => {
        setMessage("");
      }, 3000);
    }
  }

  // Function to check if all fields are filled
  async function checkAllFields() {
    if (!name || !email || !password || !confirmPassword) {
      setMessage("Please fill all fields!");
      setTimeout(() => {
        setMessage("");
      }, 3000);
      return false;
    }
    return true;
  }

  async function checkEmailTaken() {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_API_URL}/get_user?email=${email}`,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );

      // Check if response.data exists and has any entries
      if (
        response.data &&
        Array.isArray(response.data) &&
        response.data.length > 0
      ) {
        setMessage("Email already taken!");
        setTimeout(() => {
          setMessage("");
        }, 3000);
        return false;
      }

      // If we get a 404 or empty array, email is available
      if (
        response.status === 404 ||
        (Array.isArray(response.data) && response.data.length === 0)
      ) {
        return true;
      }

      return true;
    } catch (error) {
      console.error("Error checking email:", error);
      console.error("Error details:", error.response || error.message);

      // If we get a 404, that means the email is available
      if (error.response && error.response.status === 404) {
        return true;
      }

      setMessage("Error checking email. Please try again.");
      setTimeout(() => {
        setMessage("");
      }, 3000);
      return false;
    }
  }

  async function checkRfidTaken() {
    try {
      const response = await axios.get(
        `${process.env.REACT_APP_BACKEND_API_URL}/get_user_by_rfid?rfid=${rfid}`,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            "Access-Control-Allow-Origin": "*",
          },
        }
      );
      if (response.data && response.data.length > 0) {
        setMessage("RFID already taken!");
        setTimeout(() => {
          setMessage("");
        }, 3000);
        return false;
      }
      return true;
    } catch (error) {
      if (
        error.response &&
        error.response.status === 404 &&
        error.response.data.error === "RFID mapping not found"
      ) {
        return true;
      }

      console.error("Error checking RFID:", error);
      console.error("Error details:", error.response || error.message);
      setMessage("Error checking RFID. Please try again.");
      setTimeout(() => {
        setMessage("");
      }, 3000);
      return false;
    }
  }

  async function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  async function checkPassword() {
    if (password !== confirmPassword) {
      setMessage("Passwords do not match!");
      setTimeout(() => {
        setMessage("");
      }, 3000);
      return false;
    }
    return true;
  }

  async function hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  }

  return (
    <div className="register-container">
      <div className="register-form">
        <h1 className="register-text">REGISTER USER</h1>
        <form onSubmit={handleRegister}>
          <label>
            <input
              type="text"
              placeholder="Name"
              name="name"
              value={name}
              onChange={(e) => setName((prev) => e.target.value)}
            />
          </label>
          <label>
            <input
              type="text"
              placeholder="Email"
              name="email"
              value={email}
              onChange={(e) => setEmail((prev) => e.target.value)}
            />
          </label>
          <label>
            <input
              type="password"
              placeholder="Password"
              name="password"
              value={password}
              onChange={(e) => setPassword((prev) => e.target.value)}
            />
          </label>
          <label>
            <input
              type="password"
              placeholder="Repeat Password"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword((prev) => e.target.value)}
            />
          </label>
          <label>
            <input
              type="text"
              placeholder="RFID (Staff Only)"
              name="rfid"
              value={rfid}
              onChange={(e) => setRfid((prev) => e.target.value)}
            />
          </label>
          {message && (
            <div
              className={message.includes("successfully") ? "success" : "error"}
            >
              {message}
            </div>
          )}
          <input type="submit" value="SUBMIT" />
          <Link to="/home">Go back</Link>
        </form>
      </div>
    </div>
  );
}
