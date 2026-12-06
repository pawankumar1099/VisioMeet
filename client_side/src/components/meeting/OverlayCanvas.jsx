import { useRef } from 'react'
import GraphicTile from './GraphicTile'
const OverlayCanvas = ({ activeTriggers, onDismiss, isHost }) => {
    const overlayRef = useRef(null)    
    return (
        <div
            ref={overlayRef}
            style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 1
            }}
        >
            {activeTriggers && activeTriggers.map(trigger => {
                
                const containerWidth = overlayRef.current.offsetWidth
                const containerHeight = overlayRef.current.offsetHeight
                const pixelX = trigger.x * containerWidth
                const pixelY = trigger.y * containerHeight

                const pixelTrigger = { ...trigger, x: pixelX, y: pixelY }

                return (
                    <GraphicTile
                        key={trigger.id}
                        trigger={pixelTrigger}
                        onDismiss={onDismiss}
                        isHost={isHost}
                    />
                )
            })}
        </div>
    )
}
export default OverlayCanvas