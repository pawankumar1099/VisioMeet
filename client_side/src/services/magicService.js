import { API_BASE } from "../utils/constants";

const makeAuthRequest = async (url, token, options = {}) => {
    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            ...(options.headers || {})
        }
    })

    const data = await response.json()
    if(!response.ok) throw data

    return data 
    
}

export const getAssetMap = async (token) => {
  const data = await makeAuthRequest(
    `${API_BASE}/api/magic/assets`,
    token
  )

  return data.data.assetMap
}
export const getAssetForKeyword = async (token, keyword) => {
  const data = await makeAuthRequest(
    `${API_BASE}/api/magic/assets/${encodeURIComponent(keyword)}`,
    token
  )
  return data.data.asset
}