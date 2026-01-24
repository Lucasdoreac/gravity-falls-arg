import { useState, useCallback } from 'react';

type CipherType = 'caesar' | 'atbash' | 'a1z26' | 'vigenere' | 'combined';
type Mode = 'encode' | 'decode';

interface CipherDecoderProps {
  locale?: 'pt-br' | 'en';
}

const labels = {
  'pt-br': {
    input: 'Texto para processar',
    output: 'Resultado',
    encode: 'Codificar',
    decode: 'Decodificar',
    copy: 'Copiar',
    copied: 'Copiado!',
    keyword: 'Palavra-chave (para Vigenère)',
    clear: 'Limpar',
  },
  'en': {
    input: 'Text to process',
    output: 'Result',
    encode: 'Encode',
    decode: 'Decode',
    copy: 'Copy',
    copied: 'Copied!',
    keyword: 'Keyword (for Vigenère)',
    clear: 'Clear',
  },
};

const cipherInfo = {
  caesar: {
    name: 'Caesar',
    description: {
      'pt-br': 'Cada letra recua 3 posições (A→X, B→Y, C→Z)',
      'en': 'Each letter shifts back 3 positions (A→X, B→Y, C→Z)',
    },
  },
  atbash: {
    name: 'Atbash',
    description: {
      'pt-br': 'Alfabeto invertido (A↔Z, B↔Y, C↔X)',
      'en': 'Reversed alphabet (A↔Z, B↔Y, C↔X)',
    },
  },
  a1z26: {
    name: 'A1Z26',
    description: {
      'pt-br': 'Letras viram números (A=1, B=2... Z=26)',
      'en': 'Letters become numbers (A=1, B=2... Z=26)',
    },
  },
  vigenere: {
    name: 'Vigenère',
    description: {
      'pt-br': 'Usa palavra-chave para codificar',
      'en': 'Uses keyword to encode',
    },
  },
  combined: {
    name: 'Combined',
    description: {
      'pt-br': 'A1Z26 + Caesar + Atbash em sequência',
      'en': 'A1Z26 + Caesar + Atbash in sequence',
    },
  },
};

// Cipher functions
function caesarEncode(text: string): string {
  return text.split('').map(char => {
    if (char.match(/[A-Z]/)) {
      return String.fromCharCode(((char.charCodeAt(0) - 65 + 3) % 26) + 65);
    }
    if (char.match(/[a-z]/)) {
      return String.fromCharCode(((char.charCodeAt(0) - 97 + 3) % 26) + 97);
    }
    return char;
  }).join('');
}

function caesarDecode(text: string): string {
  return text.split('').map(char => {
    if (char.match(/[A-Z]/)) {
      return String.fromCharCode(((char.charCodeAt(0) - 65 - 3 + 26) % 26) + 65);
    }
    if (char.match(/[a-z]/)) {
      return String.fromCharCode(((char.charCodeAt(0) - 97 - 3 + 26) % 26) + 97);
    }
    return char;
  }).join('');
}

function atbash(text: string): string {
  return text.split('').map(char => {
    if (char.match(/[A-Z]/)) {
      return String.fromCharCode(90 - (char.charCodeAt(0) - 65));
    }
    if (char.match(/[a-z]/)) {
      return String.fromCharCode(122 - (char.charCodeAt(0) - 97));
    }
    return char;
  }).join('');
}

function a1z26Encode(text: string): string {
  return text.toUpperCase().split('').map(char => {
    if (char.match(/[A-Z]/)) {
      return (char.charCodeAt(0) - 64).toString();
    }
    if (char === ' ') return ' ';
    return char;
  }).join('-').replace(/- -/g, ' ').replace(/--+/g, '-');
}

function a1z26Decode(text: string): string {
  return text.split(/[\s]+/).map(word => {
    return word.split('-').map(num => {
      const n = parseInt(num);
      if (n >= 1 && n <= 26) {
        return String.fromCharCode(64 + n);
      }
      return num;
    }).join('');
  }).join(' ');
}

function vigenereEncode(text: string, keyword: string): string {
  if (!keyword) return text;
  const key = keyword.toUpperCase().replace(/[^A-Z]/g, '');
  if (!key) return text;

  let keyIndex = 0;
  return text.split('').map(char => {
    if (char.match(/[A-Z]/)) {
      const shift = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex++;
      return String.fromCharCode(((char.charCodeAt(0) - 65 + shift) % 26) + 65);
    }
    if (char.match(/[a-z]/)) {
      const shift = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex++;
      return String.fromCharCode(((char.charCodeAt(0) - 97 + shift) % 26) + 97);
    }
    return char;
  }).join('');
}

function vigenereDecode(text: string, keyword: string): string {
  if (!keyword) return text;
  const key = keyword.toUpperCase().replace(/[^A-Z]/g, '');
  if (!key) return text;

  let keyIndex = 0;
  return text.split('').map(char => {
    if (char.match(/[A-Z]/)) {
      const shift = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex++;
      return String.fromCharCode(((char.charCodeAt(0) - 65 - shift + 26) % 26) + 65);
    }
    if (char.match(/[a-z]/)) {
      const shift = key.charCodeAt(keyIndex % key.length) - 65;
      keyIndex++;
      return String.fromCharCode(((char.charCodeAt(0) - 97 - shift + 26) % 26) + 97);
    }
    return char;
  }).join('');
}

function combinedEncode(text: string): string {
  // A1Z26 → Caesar → Atbash
  const step1 = a1z26Encode(text);
  // For combined, we need to encode the letters in the result
  const step2 = caesarEncode(step1.replace(/\d+/g, match => {
    return String.fromCharCode(64 + parseInt(match));
  }));
  return atbash(step2);
}

function combinedDecode(text: string): string {
  // Atbash → Caesar → A1Z26
  const step1 = atbash(text);
  const step2 = caesarDecode(step1);
  return a1z26Decode(step2.split('').map(char => {
    if (char.match(/[A-Z]/)) {
      return (char.charCodeAt(0) - 64).toString();
    }
    return char;
  }).join('-'));
}

export default function CipherDecoder({ locale = 'pt-br' }: CipherDecoderProps) {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [cipher, setCipher] = useState<CipherType>('caesar');
  const [mode, setMode] = useState<Mode>('decode');
  const [keyword, setKeyword] = useState('');
  const [copied, setCopied] = useState(false);

  const t = labels[locale];

  const process = useCallback((text: string, cipherType: CipherType, processMode: Mode, key: string) => {
    if (!text) return '';

    switch (cipherType) {
      case 'caesar':
        return processMode === 'encode' ? caesarEncode(text) : caesarDecode(text);
      case 'atbash':
        return atbash(text); // Atbash is its own inverse
      case 'a1z26':
        return processMode === 'encode' ? a1z26Encode(text) : a1z26Decode(text);
      case 'vigenere':
        return processMode === 'encode' ? vigenereEncode(text, key) : vigenereDecode(text, key);
      case 'combined':
        return processMode === 'encode' ? combinedEncode(text) : combinedDecode(text);
      default:
        return text;
    }
  }, []);

  const handleInputChange = (value: string) => {
    setInput(value);
    setOutput(process(value, cipher, mode, keyword));
  };

  const handleCipherChange = (newCipher: CipherType) => {
    setCipher(newCipher);
    setOutput(process(input, newCipher, mode, keyword));
  };

  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    setOutput(process(input, cipher, newMode, keyword));
  };

  const handleKeywordChange = (value: string) => {
    setKeyword(value);
    if (cipher === 'vigenere') {
      setOutput(process(input, cipher, mode, value));
    }
  };

  const handleCopy = async () => {
    if (output) {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClear = () => {
    setInput('');
    setOutput('');
    setKeyword('');
  };

  return (
    <div className="space-y-6">
      {/* Cipher Type Selection */}
      <div className="flex flex-wrap gap-2">
        {(Object.keys(cipherInfo) as CipherType[]).map((type) => (
          <button
            key={type}
            onClick={() => handleCipherChange(type)}
            className={`px-4 py-2 rounded font-mono text-sm transition-all duration-300 border ${
              cipher === type
                ? 'bg-cipher-gold text-cipher-black border-cipher-gold'
                : 'border-cipher-gold/30 text-cipher-muted hover:border-cipher-gold hover:text-cipher-gold'
            }`}
          >
            {cipherInfo[type].name}
          </button>
        ))}
      </div>

      {/* Cipher Description */}
      <p className="text-sm text-cipher-muted">
        {cipherInfo[cipher].description[locale]}
      </p>

      {/* Mode Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => handleModeChange('decode')}
          className={`flex-1 py-3 rounded font-medium transition-all duration-300 ${
            mode === 'decode'
              ? 'bg-cipher-gold text-cipher-black'
              : 'bg-cipher-dark border border-cipher-gold/30 text-cipher-muted hover:text-cipher-gold'
          }`}
        >
          {t.decode}
        </button>
        <button
          onClick={() => handleModeChange('encode')}
          className={`flex-1 py-3 rounded font-medium transition-all duration-300 ${
            mode === 'encode'
              ? 'bg-cipher-gold text-cipher-black'
              : 'bg-cipher-dark border border-cipher-gold/30 text-cipher-muted hover:text-cipher-gold'
          }`}
        >
          {t.encode}
        </button>
      </div>

      {/* Vigenère Keyword Input */}
      {cipher === 'vigenere' && (
        <div>
          <label className="block text-sm text-cipher-muted mb-2">
            {t.keyword}
          </label>
          <input
            type="text"
            value={keyword}
            onChange={(e) => handleKeywordChange(e.target.value)}
            placeholder="WIDTHSIXFINGERSHAND"
            className="w-full bg-cipher-dark border border-cipher-gold/30 rounded px-4 py-3 text-cipher-text font-mono placeholder-cipher-muted/50 focus:outline-none focus:border-cipher-gold focus:ring-1 focus:ring-cipher-gold/50 transition-all duration-300"
          />
        </div>
      )}

      {/* Input/Output */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm text-cipher-muted mb-2">
            {t.input}
          </label>
          <textarea
            value={input}
            onChange={(e) => handleInputChange(e.target.value)}
            placeholder={cipher === 'a1z26' && mode === 'decode'
              ? '20-8-5-18-5 1-18-5 14-15 1-3-3-9-4-5-14-20-19'
              : 'WKHUH DUH QR DFFLGHQWV'
            }
            className="w-full h-40 bg-cipher-dark border border-cipher-gold/30 rounded px-4 py-3 text-cipher-text font-mono placeholder-cipher-muted/50 resize-none focus:outline-none focus:border-cipher-gold focus:ring-1 focus:ring-cipher-gold/50 transition-all duration-300"
          />
        </div>
        <div>
          <label className="block text-sm text-cipher-muted mb-2">
            {t.output}
          </label>
          <textarea
            value={output}
            readOnly
            placeholder={locale === 'pt-br' ? 'O resultado aparecerá aqui...' : 'Result will appear here...'}
            className="w-full h-40 bg-cipher-gold/5 border border-cipher-gold/30 rounded px-4 py-3 text-cipher-green font-mono placeholder-cipher-muted/50 resize-none focus:outline-none"
          />
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-4">
        <button
          onClick={handleCopy}
          disabled={!output}
          className={`px-6 py-3 rounded font-medium transition-all duration-300 flex items-center gap-2 ${
            output
              ? 'bg-cipher-gold text-cipher-black hover:bg-cipher-orange'
              : 'bg-cipher-dark text-cipher-muted cursor-not-allowed'
          }`}
        >
          {copied ? (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              {t.copied}
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              {t.copy}
            </>
          )}
        </button>
        <button
          onClick={handleClear}
          className="px-6 py-3 rounded font-medium border border-cipher-gold/30 text-cipher-muted hover:text-cipher-gold hover:border-cipher-gold transition-all duration-300"
        >
          {t.clear}
        </button>
      </div>
    </div>
  );
}
