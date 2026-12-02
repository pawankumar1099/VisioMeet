import { httpClient } from "../utils/httpClient";

export const meetingsService= {
    createInstantMeeting : async (token) =>{
        return httpClient('/api/meetings/instant', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`}
        });
    },
    createMeeting : async (meetingData, token) => {
        return httpClient('/api/meetings/create', {
            method: 'POST',
            body: JSON.stringify(meetingData),
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    getMyMeetings: async (token) => {
        return httpClient('/api/meetings/my', {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    validateRoom: async (roomCode, token) => {
        return httpClient(`/api/meetings/${roomCode}/validate`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
        });
    },
    //ab inki zrurat to nhi hai 
    saveAgenda: async(roomCode ,agenda ,token)=>{
        return httpClient(`/api/meetings/${roomCode}/agenda` ,{
            method : 'POST',
            body: JSON.stringify({agenda}),
        })
    },
    getAgenda: async(roomCode ,token)=>{
        return httpClient(`/api/meetings/${roomCode}/agenda` ,{
            method: 'GET'
        })
    }
};