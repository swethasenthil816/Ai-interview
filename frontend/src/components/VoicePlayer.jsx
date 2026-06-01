function VoicePlayer({ isPlaying }) {
  const bars = Array.from({ length: 10 }, (_, i) => i);

  return (
    <div className="voice-player">
      <div className="voice-player__waveform">
        {bars.map((i) => (
          <div
            key={i}
            className={`voice-player__bar ${
              isPlaying ? 'voice-player__bar--active' : 'voice-player__bar--inactive'
            }`}
          />
        ))}
      </div>
      {isPlaying && (
        <span className="voice-player__label">AI is speaking...</span>
      )}
    </div>
  );
}

export default VoicePlayer;
