import styles from './GraphicTile.module.css'

const GraphicTile = ({ trigger, onDismiss, isHost }) => {
    if (!trigger || !trigger.assetUrl) {
        console.warn('asset url nhi aaya')
        return null
    }
    const { id, assetUrl, assetType, keyword, x, y } = trigger

    return (
        <div className={styles.tile} style={{ left: x, top: y }}>
            {isHost && (
                <button
                    className={styles.dismissBtn}
                    style={{ pointerEvents: 'auto' }}
                    onClick={() => onDismiss(id)}
                    title="Dismiss graphic"
                > X </button>
            )}
            {assetType === 'emoji' ? (
                <span className={styles.emoji} role="img" aria-label={keyword}>
                    {assetUrl}
                </span>
            ) : (
                <img src={assetUrl} alt={keyword || 'Meeting graphic'} className={styles.graphic} />
            )}
        </div>
    )
}
export default GraphicTile