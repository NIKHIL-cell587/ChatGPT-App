import './App.css'
import Sidebar from './Sidebar';
import ChatWindow from './ChatWindow';
import { MyContext } from './MyContext';
import { useState, useEffect } from 'react';
import { v1 as uuidv1 } from 'uuid';

function App() {
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]);
  const [newChat, setNewChat] = useState(true);
  const [allThread, setAllThread] = useState([]);
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const [googleError, setGoogleError] = useState('');

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId.includes('YOUR_GOOGLE_CLIENT_ID')) {
      setGoogleError('Google client ID is not configured correctly. Please set VITE_GOOGLE_CLIENT_ID in Frontend/.env with a valid OAuth client ID and add your app origin to Google Cloud authorized JavaScript origins.');
      return;
    }

    const initializeGoogle = () => {
      if (window.google?.accounts?.id) {
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: handleCredentialResponse,
          ux_mode: 'popup',
        });
        setGoogleReady(true);
      }
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = initializeGoogle;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleCredentialResponse = (response) => {
    try {
      const payload = JSON.parse(atob(response.credential.split('.')[1]));
      setUser({
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
      });
      setIsLoggedIn(true);
      setNewChat(true);
    } catch (error) {
      console.error('Google sign-in failed:', error);
    }
  };

  const handleGoogleSignIn = () => {
    if (googleError) {
      alert(googleError);
      return;
    }

    if (googleReady && window.google?.accounts?.id) {
      window.google.accounts.id.prompt();
    } else {
      alert('Google sign-in is not ready yet. Please refresh the page and try again.');
    }
  };

  const handleSignOut = () => {
    setUser(null);
    setIsLoggedIn(false);
    setPrevChats([]);
    setReply('');
    setPrompt('');
    setNewChat(true);
    setCurrThreadId(uuidv1());
  };

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    prevChats, setPrevChats,
    newChat, setNewChat,
    allThread, setAllThread,
    user, setUser,
    isLoggedIn,
    handleGoogleSignIn,
    handleSignOut,
    googleError,
  };

  return (
    <div className='app'>
      <MyContext.Provider value={providerValues}>
        <Sidebar />
        <ChatWindow />
      </MyContext.Provider>
    </div>
  );
}

export default App;
