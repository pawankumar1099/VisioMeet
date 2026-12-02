export const SOCKET_EVENTS = Object.freeze({
    ROOM_JOIN: 'room:join',
    ROOM_LEAVE: 'room:leave',
    ROOM_PARTICIPANTS:'room:participants',
    ROOM_USER_JOINED:'room:user-joined',
    ROOM_USER_LEFT:'room:user-left',
    WEBRTC_OFFER:'webrtc:offer',
    WEBRTC_ANSWER:'webrtc:answer',
    WEBRTC_ICE_CANDIDATE:'webrtc:ice-candidate',
    MEDIA_MUTE_TOGGLE:'media:mute-toggle',
    MEDIA_CAMERA_TOGGLE:'media:camera-toggle',
    MEDIA_STATE_CHANGED:'media:state-changed',
    CHAT_SEND_MESSAGE:'chat:send-message',
    CHAT_NEW_MESSAGE:'chat:new-message',
    CHAT_TYPING:'chat:typing',
    CHAT_USER_TYPING:'chat:user-typing',
    CHAT_FETCH_HISTORY:'chat:fetch-history',
    CHAT_HISTORY:'chat:history',

    AGENDA_FETCH:'agenda:fetch',
    AGENDA_SAVE:'agenda:save',
    AGENDA_CURRENT:'agenda:current',
    AGENDA_UPDATED:'agenda:updated',

    REACTION_SEND:'reaction:send',
    REACTION_RECEIVED:'reaction:received',
    HOST_MUTE_ALL:'host:mute-all',
    HOST_ALL_MUTED:'host:all-muted',
    HOST_REMOVE_PARTICIPANT:'host:remove-participant',
    HOST_END_MEETING:'host:end-meeting',
    MEETING_ENDED:'meeting:ended',
    YOU_WERE_REMOVED:'you:were-removed',
    ERROR_SERVER:'error:server',
    ERROR_UNAUTHORIZED:'error:unauthorized',




})

export const MAGIC_EVENTS = Object.freeze({
  MODE_STARTED: 'magic:mode-started',
  MODE_STOPPED: 'magic:mode-stopped',
  GRAPHIC_TRIGGER: 'magic:graphic-trigger',
  GRAPHIC_DISMISS: 'magic:graphic-dismiss',
  ASSETS_READY: 'magic:assets-ready'
})

export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE