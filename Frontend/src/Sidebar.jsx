import "./Sidebar.css";
import { useContext, useEffect } from "react";
import { MyContext } from './MyContext';
import {v1 as uuidv1} from "uuid";
import logo from "./assets/blacklogo.png";
function Sidebar(){
    const {allThread,setAllThread,currThreadId,setNewChat,setPrompt,setReply,setPrevChats,setCurrThreadId,isLoggedIn,user,handleGoogleSignIn,handleSignOut,googleError}=useContext(MyContext);
    const BASE_URL = "https://chatgpt-app-4ybb.onrender.com";
    const getAllThreads = async()=>{
        try{
          const response=await fetch(`${BASE_URL}/api/thread`);
          const res = await response.json();
        //   console.log(res);
          const filterData=res.map(thread=>({threadId:thread.threadId,title:thread.title}));
        //   console.log(filterData);
          setAllThread(filterData);
        }catch(error){
            console.log(error);
        }
    };
    useEffect(()=>{
      getAllThreads();
    },[currThreadId]);


    const createNewChat=()=>{
      setNewChat(true);
      setPrompt("");
      setReply(null);
      setPrevChats([]);
      setCurrThreadId(uuidv1());
    }


    const changeThread =async(newThreadId)=>{
      setCurrThreadId(newThreadId);
      try{ 
        const response=await fetch(`${BASE_URL}/api/thread/${newThreadId}`);
        const res= await response.json();
        console.log(res);
        setPrevChats(res);
        setNewChat(false);
        setReply(null);
      }catch(error){
        console.log(error);
      }
    }


    const deleteThread=async(deleteThreadId)=>{
        try{
          const response=await fetch(`${BASE_URL}/api/thread/${deleteThreadId}`,{method:"DELETE"});
          const res=await response.json();
          console.log(res);
          console.log("deleteId:", deleteThreadId);
          
          setAllThread(prevThread=>{
            console.log("threads:", prevThread);
            return prevThread.filter(thread=>thread.threadId!==deleteThreadId);
          });
        }
        catch(error){
            console.log(error);
        }
    }
    return (
        <section className="sidebar">
            {/* new chat button */}
            <button onClick={createNewChat}>
                <img src={logo} alt="gpt logo" className="logo"></img>
                <span><i className="fa-solid fa-pen-to-square"></i></span>
            </button>

            <div className="login-panel">
              {isLoggedIn ? (
                <div className="user-card">
                  {user?.picture && <img src={user.picture} alt={user.name} className="user-avatar" />}
                  <div>
                    <p className="user-name">Signed in as</p>
                    <p className="user-email">{user?.name || user?.email}</p>
                  </div>
                  <button className="logout-button" onClick={handleSignOut}>Sign out</button>
                </div>
              ) : (
                <>
                  <button className="google-signin-button" onClick={handleGoogleSignIn}>
                    Sign in with Gmail
                  </button>
                  {googleError && <p className="google-error">{googleError}</p>}
                </>
              )}
            </div>
            
            {/* history */}
            <ul className="history">
               {
                allThread?.map((thread,idx)=>(
                    <li key={idx} 
                    onClick={(e)=>changeThread(thread.threadId)}>
                    {thread.title} <i className="fa-solid fa-trash"
                    onClick={(e)=>{
                      e.stopPropagation();
                      deleteThread(thread.threadId);
                    }
                    }
                    ></i></li>
                ))
               }
            </ul>

            {/* sign */}
            <div className="sign">
                <p>By Nikhil &hearts;</p>
            </div>
        </section>
    )
}
export default Sidebar;