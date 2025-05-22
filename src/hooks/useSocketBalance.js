import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { io } from "socket.io-client";
import { setBalance } from "../store/userSlice";

const useSocketBalance = () => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!user.rfid) {
      console.log("No user RFID found, skipping socket connection");
      return;
    }

    // Only create socket if it doesn't exist
    if (!socketRef.current) {
      socketRef.current = io(process.env.REACT_APP_BACKEND_API_URL);

      socketRef.current.on("connect", () => {
        socketRef.current.emit("registerUser", user.rfid);
      });

      socketRef.current.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
      });

      // Listen for balance updates
      socketRef.current.on("balanceUpdate", (data) => {
        if (data.rfid === user.rfid) {
          console.log(
            "RFID match! Updating balance from",
            user.balance,
            "to",
            data.newBalance
          );
          dispatch(setBalance(data.newBalance));
        } else {
          console.log("RFID mismatch - ignoring update");
        }
      });
    }

    // Clean up on unmount
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [user.rfid, dispatch, user.balance]);
};

export default useSocketBalance;
