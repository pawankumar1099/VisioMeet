const magicService = require('../modules/magic/magic.service')
const { pool } = require('../config/db')

module.exports = (io, socket) => {
    const {userId, name} = socket.user 

    const getRoomCode = () => {
        return [...socket.rooms].find(r => r !== socket.id)
    }

    socket.on('magic:mode-started', async ({roomCode}) => {
        try {
            const result = await pool.query(
                'SELECT host_id FROM meetings WHERE room_code = $1',
                [roomCode]
            )
            const meeting = result.rows[0]

            if(!meeting || meeting.host_id !== userId) {
                socket.emit('error:unauthorized', {
                    message: 'Only the host can activate magic mode'
                })
                return 
            }

            io.to(roomCode).emit('magic:mode-started', {
                hostId: userId,
                hostName: name
            })

            console.log(`[magic] Magic mode started kiya he ${name} in bhai sahab ne, in room ${roomCode}`)

        } catch (err){
            console.error('[Magic] magic: mode-started error:', err)
        }        
    })
  socket.on('magic:mode-stopped', async ({ roomCode }) => {
    try {

      const result = await pool.query(
        'SELECT host_id FROM meetings WHERE room_code = $1',
        [roomCode]
      )

      const meeting = result.rows[0]
      if (!meeting || meeting.host_id !== userId) {
        socket.emit('error:unauthorized', {
          message: 'Only the host can deactivate magic mode'
        })
        return
      }

      io.to(roomCode).emit('magic:mode-stopped', { hostId: userId })

      console.log(`[magic] Magic mode stopped by ${name} in room ${roomCode}`)
    } catch (err) {
      console.error('[magic] magic:mode-stopped error:', err)
    }
  })

  socket.on('magic:graphic-trigger', async ({
    roomCode, triggerId, keyword, assetUrl, assetType, x, y
  }) => {
    try {
  
      const result = await pool.query(
        'SELECT id, host_id FROM meetings WHERE room_code = $1',
        [roomCode]
      )

      const meeting = result.rows[0]
      if (!meeting || meeting.host_id !== userId) {
        socket.emit('error:unauthorized', {
          message: 'Only the host can trigger graphics'
        })
        return
      }

      if (x < 0 || x > 1 || y < 0 || y > 1) {
        console.warn(`[magic] Invalid coordinates: x=${x}, y=${y}`)
        return
      }


      io.to(roomCode).emit('magic:graphic-trigger', {
        triggerId,
        keyword,
        assetUrl,
        assetType,
        x,
        y,
        triggeredBy: userId,
        triggeredByName: name
      })

      magicService.logTriggerEvent(
        meeting.id,
        userId,
        keyword,
        assetUrl,
        x,
        y
      )

      console.log(`[magic] Graphic triggered: ${keyword} at (${x.toFixed(2)}, ${y.toFixed(2)}) in room ${roomCode}`)
    } catch (err) {
      console.error('[magic] magic:graphic-trigger error:', err)
    }
  })

  socket.on('magic:graphic-dismiss', async ({ roomCode, triggerId }) => {
    try {

      const result = await pool.query(
        'SELECT host_id FROM meetings WHERE room_code = $1',
        [roomCode]
      )

      const meeting = result.rows[0]
      if (!meeting || meeting.host_id !== userId) {
        socket.emit('error:unauthorized', {
          message: 'Only the host can dismiss graphics'
        })
        return
      }


      io.to(roomCode).emit('magic:graphic-dismiss', { triggerId })

      console.log(`[magic] Graphic dismissed: ${triggerId} in room ${roomCode}`)
    } catch (err) {
      console.error('[magic] magic:graphic-dismiss error:', err)
    }
  })
}