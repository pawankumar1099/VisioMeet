import { createContext } from 'react'
import useMediaDevices from '../hooks/useMediaDevices'

export const MediaContext = createContext(null)

export const MediaProvider = ({ children }) => {
    const media = useMediaDevices()
    return (
        <MediaContext.Provider value={media}>
            {children}
        </MediaContext.Provider>
    )
}