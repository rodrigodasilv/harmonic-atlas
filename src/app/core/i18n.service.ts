import { Injectable, signal } from '@angular/core';

export type Locale = 'pt-BR' | 'en-US';

const translations: Record<Locale, Record<string, string>> = {
  'pt-BR': {
    brandSubtitle: 'Explorador de tonalidade', scale: 'Escala', selectedKey: 'Tonalidade selecionada', major: 'Maior', naturalMinor: 'Menor Natural',
    keySpace: 'Espaço tonal', fourths: 'Círculo de Quartas', fifth: 'Círculo de Quintas', fifths: 'Círculo de Quintas', fourthsShort: '4as', fifthsShort: '5as', twelveMajorKeys: 'Doze tonalidades maiores', adjacentKeys: 'Tonalidades adjacentes',
    harmonicGraph: 'Gráfico harmônico', reset: 'Redefinir', resetTitle: 'Redefinir gráfico', all: 'Todos', tonic: 'Tônica', predominant: 'Predominante', dominant: 'Dominante',
    directedGraph: 'Gráfico harmônico dirigido', progressions: 'Progressões', progressionTemplates: 'Modelos em cifragem romana',
    cadence: 'Cadência', popResolution: 'Resolução pop', minorTurnaround: 'Virada menor', axisProgression: 'Progressão em eixo',
    chordAnalysis: 'Análise do acorde', harmonicFunction: 'Função harmônica', majorQuality: 'Maior', minorQuality: 'Menor', diminishedQuality: 'Diminuto',
    constituentNotes: 'Notas constituintes', scaleContext: 'Contexto da escala', availableTransitions: 'Transições disponíveis', language: 'Idioma', noteNames: 'Nome das notas', letters: 'C, D, E…', solfege: 'Dó, Ré, Mi…', toggleOrientation: 'Alternar orientação do círculo',
  },
  'en-US': {
    brandSubtitle: 'Tonality explorer', scale: 'Scale', selectedKey: 'Selected key', major: 'Major', naturalMinor: 'Natural Minor',
    keySpace: 'Key space', fourths: 'Circle of Fourths', fifth: 'Circle of Fifths', fifths: 'Circle of Fifths', fourthsShort: '4ths', fifthsShort: '5ths', twelveMajorKeys: 'Twelve major keys', adjacentKeys: 'Adjacent keys',
    harmonicGraph: 'Harmonic graph', reset: 'Reset', resetTitle: 'Reset graph', all: 'All', tonic: 'Tonic', predominant: 'Predominant', dominant: 'Dominant',
    directedGraph: 'Directed harmonic graph', progressions: 'Progressions', progressionTemplates: 'Roman numeral templates',
    cadence: 'Cadence', popResolution: 'Pop resolution', minorTurnaround: 'Minor turnaround', axisProgression: 'Axis progression',
    chordAnalysis: 'Chord analysis', harmonicFunction: 'Harmonic function', majorQuality: 'Major', minorQuality: 'Minor', diminishedQuality: 'Diminished',
    constituentNotes: 'Constituent notes', scaleContext: 'Scale context', availableTransitions: 'Available transitions', language: 'Language', noteNames: 'Note names', letters: 'C, D, E…', solfege: 'Do, Re, Mi…', toggleOrientation: 'Toggle circle orientation',
  },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly locale = signal<Locale>(this.getInitialLocale());

  translate(key: string): string {
    return translations[this.locale()][key] ?? key;
  }

  setLocale(locale: Locale): void {
    this.locale.set(locale);
    localStorage.setItem('harmonic-atlas.locale', locale);
    document.documentElement.lang = locale;
  }

  private getInitialLocale(): Locale {
    const saved = localStorage.getItem('harmonic-atlas.locale');
    return saved === 'en-US' ? 'en-US' : 'pt-BR';
  }
}
