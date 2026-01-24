import { useState, useRef } from 'react';

interface AudioReverserProps {
  locale?: 'pt-br' | 'en';
}

const labels = {
  'pt-br': {
    title: 'Inversor de Áudio',
    upload: 'Arraste um arquivo de áudio ou clique para selecionar',
    formats: 'Formatos suportados: MP3, WAV, OGG, M4A',
    playOriginal: 'Tocar Original',
    playReversed: 'Tocar Invertido',
    stop: 'Parar',
    loading: 'Processando...',
    error: 'Erro ao processar áudio',
    noFile: 'Nenhum arquivo selecionado',
    examples: 'Exemplos do Show',
  },
  'en': {
    title: 'Audio Reverser',
    upload: 'Drag an audio file or click to select',
    formats: 'Supported formats: MP3, WAV, OGG, M4A',
    playOriginal: 'Play Original',
    playReversed: 'Play Reversed',
    stop: 'Stop',
    loading: 'Processing...',
    error: 'Error processing audio',
    noFile: 'No file selected',
    examples: 'Show Examples',
  },
};

const themeWhispers = [
  {
    season: 'Temporada 1',
    reversed: 'Three letters back',
    meaning: 'Dica para usar a cifra de César (3 letras para trás)',
  },
  {
    season: 'Temporada 2',
    reversed: "I'm watching you nerds",
    meaning: 'Bill Cipher observando os espectadores',
  },
  {
    season: 'Weirdmageddon',
    reversed: 'Goodbye Gravity Falls',
    meaning: 'Despedida da série no episódio final',
  },
];

export default function AudioReverser({ locale = 'pt-br' }: AudioReverserProps) {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [reversedUrl, setReversedUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<'original' | 'reversed' | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = labels[locale];

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      await processFile(selectedFile);
    }
  };

  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      await processFile(droppedFile);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const processFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    setIsProcessing(true);

    try {
      // Create URL for original audio
      const originalUrl = URL.createObjectURL(selectedFile);
      setAudioUrl(originalUrl);

      // Process and reverse the audio
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const arrayBuffer = await selectedFile.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      // Create reversed buffer
      const reversedBuffer = audioContext.createBuffer(
        audioBuffer.numberOfChannels,
        audioBuffer.length,
        audioBuffer.sampleRate
      );

      for (let channel = 0; channel < audioBuffer.numberOfChannels; channel++) {
        const originalData = audioBuffer.getChannelData(channel);
        const reversedData = reversedBuffer.getChannelData(channel);
        for (let i = 0; i < originalData.length; i++) {
          reversedData[i] = originalData[originalData.length - 1 - i];
        }
      }

      // Convert reversed buffer to WAV blob
      const wavBlob = audioBufferToWav(reversedBuffer);
      const reversedBlobUrl = URL.createObjectURL(wavBlob);
      setReversedUrl(reversedBlobUrl);

      await audioContext.close();
    } catch (err) {
      setError(t.error);
      console.error('Audio processing error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  const audioBufferToWav = (buffer: AudioBuffer): Blob => {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1; // PCM
    const bitDepth = 16;

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;

    const dataLength = buffer.length * blockAlign;
    const bufferLength = 44 + dataLength;

    const arrayBuffer = new ArrayBuffer(bufferLength);
    const view = new DataView(arrayBuffer);

    // WAV header
    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + dataLength, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    // Write audio data
    const offset = 44;
    const channels: Float32Array[] = [];
    for (let i = 0; i < numChannels; i++) {
      channels.push(buffer.getChannelData(i));
    }

    for (let i = 0; i < buffer.length; i++) {
      for (let channel = 0; channel < numChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, channels[channel][i]));
        const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
        view.setInt16(offset + (i * blockAlign) + (channel * bytesPerSample), intSample, true);
      }
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' });
  };

  const writeString = (view: DataView, offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };

  const playAudio = (type: 'original' | 'reversed') => {
    if (audioRef.current) {
      audioRef.current.pause();
    }

    const url = type === 'original' ? audioUrl : reversedUrl;
    if (!url) return;

    audioRef.current = new Audio(url);
    audioRef.current.onended = () => setIsPlaying(null);
    audioRef.current.play();
    setIsPlaying(type);
  };

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setIsPlaying(null);
  };

  return (
    <div className="space-y-6">
      {/* File Upload */}
      <div
        onClick={() => fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        className="border-2 border-dashed border-cipher-gold/30 rounded-lg p-8 text-center cursor-pointer hover:border-cipher-gold/50 transition-colors"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <div className="text-4xl mb-4">🎵</div>
        <p className="text-cipher-text/80 mb-2">{t.upload}</p>
        <p className="text-cipher-muted text-sm">{t.formats}</p>
        {file && (
          <p className="text-cipher-gold mt-4 font-mono text-sm">
            {file.name}
          </p>
        )}
      </div>

      {/* Processing State */}
      {isProcessing && (
        <div className="text-center py-4">
          <div className="animate-spin w-8 h-8 border-2 border-cipher-gold border-t-transparent rounded-full mx-auto mb-2"></div>
          <p className="text-cipher-muted">{t.loading}</p>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 text-center">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Playback Controls */}
      {audioUrl && reversedUrl && !isProcessing && (
        <div className="flex flex-wrap justify-center gap-4">
          <button
            onClick={() => isPlaying === 'original' ? stopAudio() : playAudio('original')}
            className={`px-6 py-3 rounded font-medium transition-all duration-300 flex items-center gap-2 ${
              isPlaying === 'original'
                ? 'bg-cipher-orange text-cipher-black'
                : 'bg-cipher-dark border border-cipher-gold/30 text-cipher-gold hover:bg-cipher-gold/10'
            }`}
          >
            {isPlaying === 'original' ? (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
                {t.stop}
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <polygon points="5,3 19,12 5,21" />
                </svg>
                {t.playOriginal}
              </>
            )}
          </button>

          <button
            onClick={() => isPlaying === 'reversed' ? stopAudio() : playAudio('reversed')}
            className={`px-6 py-3 rounded font-medium transition-all duration-300 flex items-center gap-2 ${
              isPlaying === 'reversed'
                ? 'bg-cipher-green text-cipher-black'
                : 'bg-cipher-gold text-cipher-black hover:bg-cipher-orange'
            }`}
          >
            {isPlaying === 'reversed' ? (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <rect x="6" y="4" width="4" height="16" />
                  <rect x="14" y="4" width="4" height="16" />
                </svg>
                {t.stop}
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <polygon points="19,3 5,12 19,21" />
                </svg>
                {t.playReversed}
              </>
            )}
          </button>
        </div>
      )}

      {/* Theme Whispers Examples */}
      <div className="mt-8 pt-6 border-t border-cipher-gold/20">
        <h3 className="text-lg text-cipher-gold mb-4">{t.examples}</h3>
        <div className="grid gap-3">
          {themeWhispers.map((whisper, index) => (
            <div key={index} className="bg-cipher-black/30 rounded-lg p-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-cipher-muted text-sm">{whisper.season}</p>
                  <p className="text-cipher-green font-mono">"{whisper.reversed}"</p>
                  <p className="text-cipher-text/60 text-sm mt-1">{whisper.meaning}</p>
                </div>
                <span className="text-2xl">🔊</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
