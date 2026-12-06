import { httpClient } from "../utils/httpClient";

export const authService ={
    registerUser : async (name , email , password)=>{
        return httpClient('/api/auth/register' , {
            method: 'POST',
            body: JSON.stringify({name , email,password})
        })
    },
    loginUser: async(email , password)=>{
        return httpClient('/api/auth/login',{
            method:'POST',
            body: JSON.stringify({ email, password})
        })
    },
    getME : async()=>{
        // This change is done by me Savita, now no longer need to pass the token here, as the httpClient now handles the header automatically.
        return httpClient('/api/auth/me', {method: 'GET'});
    },
    refreshToken : async()=>{
        return httpClient('/api/auth/refresh',{
            method: 'POST'
        })
    },
    logoutUser : async()=>{
        return httpClient('/api/auth/logout',{
            method: 'POST'
        })
    }
};