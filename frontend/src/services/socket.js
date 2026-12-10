import {io} from "socket.io-client";

const socketUrl = import.meta.env.VITE_SOCKET_URL
    || import.meta.env.VITE_API_URL
    || (import.meta.env.DEV ? "http://localhost:5000" : null);

const socket = socketUrl
    ? io(socketUrl, {
        withCredentials: true,
        autoConnect: false
    })
    : null;

export default socket;