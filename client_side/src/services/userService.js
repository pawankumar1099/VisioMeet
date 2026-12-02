import {httpClient} from '../utils/httpClient'

export const userProfile ={
    getProfile : async(token) => {
        return httpClient('api/users/profile',{
            method : 'GET',
            headers : {Authorization :`Bearer ${token}`}
        })
    }
}