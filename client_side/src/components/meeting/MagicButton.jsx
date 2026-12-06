import styles from './MagicButton.module.css'

const MagicButton = ({ isMagicActive, onToggle, isHost, isModelLoading }) => {
    if (!isHost) return null
    let btnClass = styles.magicBtn
    if (isMagicActive) {
        btnClass = styles.magicBtn + ' ' + styles.active
    }

    return (
        <button 
            className={btnClass} 
            onClick={onToggle}
            disabled={isModelLoading}
            title={isMagicActive ? 'Stop Magic' : 'Start Magic: point for a star or show an open palm for party'}
        >
            {isModelLoading ? (
                <span>...</span>
            ) : (
                <span>{isMagicActive ? 'Stop Magic' : 'Start Magic'}</span>
            )}
        </button>
    )
}
export default MagicButton