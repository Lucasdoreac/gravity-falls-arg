# CLAUDE.md - Projeto Remotion

**Workspace:** `C:\Users\ludoc\remotion`
**Framework:** Remotion - Criação de vídeos em React

---

## Sobre a Skill Remotion Best Practices

Este projeto utiliza a skill `remotion-best-practices` instalada em `~/.agents/skills/remotion-best-practices/`.

A skill contém **32 arquivos de regras** cobrindo:
- Animações, timing, sequenciamento
- Áudio, vídeo, imagens, GIFs
- Transições entre cenas
- Legendas (captions) estilo TikTok
- Fontes, Tailwind, 3D, Lottie, gráficos
- Medição de DOM e texto

---

## Regras Fundamentais do Remotion

### 1. Animações SEMPRE via `useCurrentFrame()`

```tsx
import { useCurrentFrame, useVideoConfig, interpolate } from "remotion";

export const FadeIn = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const opacity = interpolate(frame, [0, 2 * fps], [0, 1], {
    extrapolateRight: 'clamp',
  });

  return <div style={{ opacity }}>Hello World!</div>;
};
```

**PROIBIDO:**
- CSS transitions (`transition-*`)
- CSS animations (`animate-*`, `@keyframes`)
- Classes de animação do Tailwind

### 2. Tempo em Segundos × FPS

Sempre escreva animações em segundos e multiplique pelo `fps`:

```tsx
const { fps } = useVideoConfig();

// 2 segundos = 2 * fps frames
const fadeIn = interpolate(frame, [0, 2 * fps], [0, 1]);
```

### 3. Estrutura de Compositions

Arquivo principal: `src/Root.tsx`

```tsx
import { Composition, Folder, Still } from "remotion";

export const RemotionRoot = () => {
  return (
    <>
      <Folder name="Videos">
        <Composition
          id="MyVideo"
          component={MyVideo}
          durationInFrames={300}
          fps={30}
          width={1080}
          height={1920}
          defaultProps={{ title: "Título" }}
        />
      </Folder>
      <Still
        id="Thumbnail"
        component={Thumbnail}
        width={1280}
        height={720}
      />
    </>
  );
};
```

### 4. Sequenciamento

```tsx
import { Sequence, Series } from "remotion";

// Sequence - delay e duração específicos
<Sequence from={1 * fps} durationInFrames={2 * fps} premountFor={1 * fps}>
  <Title />
</Sequence>

// Series - sequencial sem overlap
<Series>
  <Series.Sequence durationInFrames={60}>
    <Intro />
  </Series.Sequence>
  <Series.Sequence durationInFrames={120}>
    <MainContent />
  </Series.Sequence>
</Series>
```

**IMPORTANTE:** Sempre use `premountFor` em Sequences!

### 5. Spring Animations

```tsx
import { spring } from "remotion";

const scale = spring({
  frame,
  fps,
  config: { damping: 200 }, // Suave, sem bounce
});

// Configs comuns:
const smooth = { damping: 200 };           // Suave
const snappy = { damping: 20, stiffness: 200 }; // Rápido
const bouncy = { damping: 8 };              // Com bounce
```

---

## Pacotes Remotion Comuns

### Áudio e Vídeo

```bash
npx remotion add @remotion/media
```

```tsx
import { Audio, Video } from "@remotion/media";
import { staticFile } from "remotion";

<Audio src={staticFile("audio.mp3")} volume={0.8} />
<Video src={staticFile("video.mp4")} playbackRate={1.5} />
```

Props disponíveis: `trimBefore`, `trimAfter`, `volume`, `muted`, `playbackRate`, `loop`, `toneFrequency`

### Transições

```bash
npx remotion add @remotion/transitions
```

```tsx
import { TransitionSeries, linearTiming } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';

<TransitionSeries>
  <TransitionSeries.Sequence durationInFrames={60}>
    <SceneA />
  </TransitionSeries.Sequence>
  <TransitionSeries.Transition
    presentation={fade()}
    timing={linearTiming({ durationInFrames: 15 })}
  />
  <TransitionSeries.Sequence durationInFrames={60}>
    <SceneB />
  </TransitionSeries.Sequence>
</TransitionSeries>
```

Transições: `fade`, `slide`, `wipe`, `flip`, `clockWipe`

### Legendas (Captions)

```bash
npx remotion add @remotion/captions
```

```tsx
import { createTikTokStyleCaptions } from '@remotion/captions';

const { pages } = createTikTokStyleCaptions({
  captions,
  combineTokensWithinMilliseconds: 1200,
});
```

---

## Checklist de Desenvolvimento

### Antes de Criar Componentes

- [ ] Verificar se `@remotion/media` está instalado (para áudio/vídeo)
- [ ] Verificar se `@remotion/transitions` está instalado (para transições)
- [ ] Verificar se `@remotion/captions` está instalado (para legendas)
- [ ] Usar `type` ao invés de `interface` para props (type safety)

### Durante Desenvolvimento

- [ ] Todas animações via `useCurrentFrame()` + `interpolate()` ou `spring()`
- [ ] Tempo sempre em `segundos * fps`
- [ ] `extrapolateRight: 'clamp'` para evitar valores fora do range
- [ ] `premountFor` em todos os `<Sequence>`
- [ ] Sem CSS transitions/animations

### Para Renderizar

```bash
# Preview no Studio
npm run dev

# Renderizar vídeo
npx remotion render src/index.ts MyComposition out/video.mp4

# Renderizar still
npx remotion still src/index.ts Thumbnail out/thumbnail.png
```

---

## Referência Rápida de Interpolação

```tsx
// Linear simples
interpolate(frame, [0, 100], [0, 1])

// Com clamp (não extrapola)
interpolate(frame, [0, 100], [0, 1], {
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
})

// Com easing
import { Easing } from "remotion";
interpolate(frame, [0, 100], [0, 1], {
  easing: Easing.inOut(Easing.quad),
})

// Spring (0 a 1 natural)
spring({ frame, fps, config: { damping: 200 } })

// Spring para range customizado
const s = spring({ frame, fps });
const rotation = interpolate(s, [0, 1], [0, 360]);
```

---

## Arquivos da Skill para Consulta

Localização: `~/.agents/skills/remotion-best-practices/rules/`

| Arquivo | Descrição |
|---------|-----------|
| `animations.md` | Fundamentos de animação |
| `timing.md` | interpolate, spring, easing |
| `sequencing.md` | Sequence, Series |
| `compositions.md` | Composition, Still, Folder |
| `audio.md` | Áudio: volume, trim, loop |
| `videos.md` | Vídeo: trim, speed, volume |
| `transitions.md` | TransitionSeries, fade, slide |
| `display-captions.md` | Legendas estilo TikTok |
| `text-animations.md` | Typewriter, word highlight |
| `fonts.md` | Google Fonts, fontes locais |
| `tailwind.md` | TailwindCSS (sem animate-*) |
| `3d.md` | Three.js, React Three Fiber |
| `charts.md` | Gráficos animados |
| `lottie.md` | Animações Lottie |

---

## Dicas de Performance

1. **Premount sempre** - Evita flash quando Sequence inicia
2. **staticFile()** - Para assets locais em `public/`
3. **calculateMetadata** - Para duração dinâmica baseada em dados
4. **Memoize cálculos pesados** - useMemo para arrays/objetos
5. **Evite re-renders** - Componentes puros quando possível

---

## Erros Comuns

| Erro | Causa | Solução |
|------|-------|---------|
| Animação não funciona | CSS animation/transition | Usar `useCurrentFrame()` |
| Vídeo não carrega | Falta `@remotion/media` | `npx remotion add @remotion/media` |
| Flash no início | Falta premount | Adicionar `premountFor` |
| Valores estourados | Sem clamp | Adicionar `extrapolateRight: 'clamp'` |

---

**Última Atualização:** 2026-01-23
