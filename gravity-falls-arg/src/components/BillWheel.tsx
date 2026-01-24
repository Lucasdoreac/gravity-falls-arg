import { useState } from 'react';

interface Symbol {
  id: string;
  name: string;
  character: string;
  meaning: string;
  angle: number;
  emoji: string;
}

interface BillWheelProps {
  locale?: 'pt-br' | 'en';
}

const symbols: Symbol[] = [
  {
    id: 'pinetree',
    name: 'Pinheiro',
    character: 'Dipper Pines',
    meaning: 'O símbolo no boné de Dipper, representando sua curiosidade e determinação na busca pela verdade.',
    angle: 0,
    emoji: '🌲',
  },
  {
    id: 'shootingstar',
    name: 'Estrela Cadente',
    character: 'Mabel Pines',
    meaning: 'Representa a personalidade brilhante, otimista e criativa de Mabel, sempre trazendo luz aos momentos escuros.',
    angle: 36,
    emoji: '⭐',
  },
  {
    id: 'questionmark',
    name: 'Interrogação',
    character: 'Soos Ramirez',
    meaning: 'O símbolo na camiseta de Soos, representando sua natureza curiosa e seu papel como o questionador.',
    angle: 72,
    emoji: '❓',
  },
  {
    id: 'sixfingers',
    name: 'Mão de Seis Dedos',
    character: 'Stanford Pines',
    meaning: 'A característica física distintiva do Autor dos Diários. Representa conhecimento proibido e sacrifício.',
    angle: 108,
    emoji: '🖐️',
  },
  {
    id: 'fez',
    name: 'Fez',
    character: 'Stanley Pines',
    meaning: 'O chapéu icônico de Stan, símbolo de sua personalidade de showman e seus segredos escondidos.',
    angle: 144,
    emoji: '🎩',
  },
  {
    id: 'glasses',
    name: 'Óculos',
    character: 'McGucket / Stanley (jovem)',
    meaning: 'Representa conhecimento e visão. Associado tanto a McGucket quanto ao jovem Stanley.',
    angle: 180,
    emoji: '👓',
  },
  {
    id: 'icebag',
    name: 'Bolsa de Gelo',
    character: 'Wendy Corduroy',
    meaning: 'Representa a natureza "cool" e relaxada de Wendy, sempre mantendo a calma sob pressão.',
    angle: 216,
    emoji: '🧊',
  },
  {
    id: 'llama',
    name: 'Lhama',
    character: 'Pacifica Northwest',
    meaning: 'Aparece no suéter de Mabel que Pacifica usa no episódio final. Representa sua redenção.',
    angle: 252,
    emoji: '🦙',
  },
  {
    id: 'pentagram',
    name: 'Pentagrama',
    character: 'Gideon Gleeful',
    meaning: 'Representa a conexão de Gideon com magia negra e o sobrenatural, e sua obsessão por poder.',
    angle: 288,
    emoji: '⭐',
  },
  {
    id: 'heart',
    name: 'Coração Costurado',
    character: 'Robbie Valentino',
    meaning: 'Representa o coração partido e costurado de Robbie, simbolizando dor emocional e arte.',
    angle: 324,
    emoji: '💔',
  },
];

export default function BillWheel({ locale = 'pt-br' }: BillWheelProps) {
  const [selectedSymbol, setSelectedSymbol] = useState<Symbol | null>(null);
  const [rotation, setRotation] = useState(0);

  const handleSymbolClick = (symbol: Symbol) => {
    setSelectedSymbol(selectedSymbol?.id === symbol.id ? null : symbol);
    // Rotate wheel to center the selected symbol
    setRotation(-symbol.angle);
  };

  return (
    <div className="flex flex-col lg:flex-row items-center gap-8">
      {/* Wheel */}
      <div className="relative w-80 h-80 md:w-96 md:h-96">
        {/* Background Circle */}
        <div className="absolute inset-0 rounded-full bg-cipher-dark border-4 border-cipher-gold/30 shadow-lg shadow-cipher-gold/10">
          {/* Inner Decorations */}
          <div className="absolute inset-8 rounded-full border-2 border-cipher-gold/20" />
          <div className="absolute inset-16 rounded-full border border-cipher-gold/10" />
        </div>

        {/* Rotating Container */}
        <div
          className="absolute inset-0 transition-transform duration-500 ease-out"
          style={{ transform: `rotate(${rotation}deg)` }}
        >
          {/* Symbols */}
          {symbols.map((symbol) => {
            const radians = (symbol.angle - 90) * (Math.PI / 180);
            const radius = 140;
            const x = 50 + (radius / 192) * 100 * Math.cos(radians);
            const y = 50 + (radius / 192) * 100 * Math.sin(radians);

            return (
              <button
                key={symbol.id}
                onClick={() => handleSymbolClick(symbol)}
                className={`absolute w-12 h-12 -ml-6 -mt-6 rounded-full flex items-center justify-center text-2xl transition-all duration-300 ${
                  selectedSymbol?.id === symbol.id
                    ? 'bg-cipher-gold text-cipher-black scale-125 shadow-lg shadow-cipher-gold/50'
                    : 'bg-cipher-dark/80 hover:bg-cipher-gold/20 hover:scale-110'
                }`}
                style={{
                  left: `${x}%`,
                  top: `${y}%`,
                  transform: `rotate(${-rotation}deg)`,
                }}
                title={symbol.name}
              >
                {symbol.emoji}
              </button>
            );
          })}
        </div>

        {/* Center - Bill Cipher Eye */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-20 h-20 bg-cipher-gold rounded-full flex items-center justify-center shadow-lg shadow-cipher-gold/30">
            <svg viewBox="0 0 100 100" className="w-16 h-16">
              {/* Triangle */}
              <polygon
                points="50,10 90,80 10,80"
                fill="#1a1a2e"
                stroke="#FFD700"
                strokeWidth="2"
              />
              {/* Eye */}
              <ellipse cx="50" cy="50" rx="15" ry="20" fill="#e0e0e0" />
              <ellipse cx="50" cy="50" rx="8" ry="12" fill="#1a1a2e" className="animate-blink" />
              <ellipse cx="47" cy="46" rx="3" ry="4" fill="white" opacity="0.6" />
            </svg>
          </div>
        </div>

        {/* Connecting Lines */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-30">
          {symbols.map((symbol) => {
            const radians = (symbol.angle - 90) * (Math.PI / 180);
            const innerRadius = 40;
            const outerRadius = 120;
            const x1 = 50 + (innerRadius / 192) * 100 * Math.cos(radians);
            const y1 = 50 + (innerRadius / 192) * 100 * Math.sin(radians);
            const x2 = 50 + (outerRadius / 192) * 100 * Math.cos(radians);
            const y2 = 50 + (outerRadius / 192) * 100 * Math.sin(radians);

            return (
              <line
                key={symbol.id}
                x1={`${x1}%`}
                y1={`${y1}%`}
                x2={`${x2}%`}
                y2={`${y2}%`}
                stroke="#FFD700"
                strokeWidth="1"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transformOrigin: 'center',
                }}
              />
            );
          })}
        </svg>
      </div>

      {/* Info Panel */}
      <div className="flex-1 max-w-md">
        {selectedSymbol ? (
          <div className="bg-cipher-dark/50 border border-cipher-gold/30 rounded-lg p-6 animate-fadeIn">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-cipher-gold/10 rounded-lg flex items-center justify-center text-4xl">
                {selectedSymbol.emoji}
              </div>
              <div>
                <h3 className="font-display text-2xl text-cipher-gold">
                  {selectedSymbol.name}
                </h3>
                <p className="text-cipher-orange font-medium">
                  {selectedSymbol.character}
                </p>
              </div>
            </div>
            <p className="text-cipher-text/80 leading-relaxed">
              {selectedSymbol.meaning}
            </p>
            <div className="mt-4 pt-4 border-t border-cipher-gold/20">
              <p className="text-sm text-cipher-muted">
                Posição na Roda: {selectedSymbol.angle}°
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-cipher-dark/30 border border-cipher-gold/20 rounded-lg p-6 text-center">
            <p className="text-cipher-text/50">
              {locale === 'pt-br'
                ? 'Clique em um símbolo para ver mais informações'
                : 'Click on a symbol to see more information'}
            </p>
          </div>
        )}

        {/* Symbol List */}
        <div className="mt-6 grid grid-cols-5 gap-2">
          {symbols.map((symbol) => (
            <button
              key={symbol.id}
              onClick={() => handleSymbolClick(symbol)}
              className={`p-2 rounded text-xl transition-all duration-200 ${
                selectedSymbol?.id === symbol.id
                  ? 'bg-cipher-gold text-cipher-black'
                  : 'bg-cipher-dark/50 hover:bg-cipher-gold/20'
              }`}
              title={symbol.name}
            >
              {symbol.emoji}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
