import { Component, inject, signal } from '@angular/core';
import { I18nService } from './core/i18n.service';
import { TranslatePipe } from './core/translate.pipe';
import {
  Chord,
  FIFTHS_ORDER,
  FOURTHS_ORDER,
  HarmonicTransition,
  ScaleType,
  getDiatonicChords,
  getHarmonicTransitions,
  relativeMinor,
  transposeProgression,
} from './core/music-theory';

@Component({
  selector: 'app-root',
  imports: [TranslatePipe],
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {
  readonly i18n = inject(I18nService);
  readonly noteNaming = signal<'letters' | 'solfege'>(this.getInitialNoteNaming());
  readonly selectedKey = signal('C');
  readonly scaleType = signal<ScaleType>('Major');
  readonly orientation = signal<'fourths' | 'fifth'>('fourths');
  readonly selectedDegree = signal(0);
  readonly activeFilter = signal<'All' | 'Tonic' | 'Predominant' | 'Dominant'>('All');
  readonly activeProgression = signal<number[] | null>(null);

  readonly progressions: Array<{ nameKey: string; degrees: number[] }> = [
    { nameKey: 'cadence', degrees: [0, 3, 4, 0] },
    { nameKey: 'popResolution', degrees: [0, 5, 1, 4] },
    { nameKey: 'minorTurnaround', degrees: [1, 4, 0] },
    { nameKey: 'axisProgression', degrees: [0, 4, 5, 3] },
  ];

  readonly graphPositions = [
    { x: 250, y: 56 },
    { x: 410, y: 126 },
    { x: 410, y: 286 },
    { x: 250, y: 356 },
    { x: 90, y: 286 },
    { x: 90, y: 126 },
    { x: 250, y: 206 },
  ];

  readonly transitions = getHarmonicTransitions();

  get keyOrder(): string[] {
    return this.orientation() === 'fourths' ? FOURTHS_ORDER : FIFTHS_ORDER;
  }

  getKeyPosition(index: number): { x: number; y: number } {
    const angle = (index * 30 - 90) * Math.PI / 180;
    return {
      x: 165 + 112 * Math.cos(angle),
      y: 165 + 112 * Math.sin(angle),
    };
  }

  get chords(): Chord[] {
    return getDiatonicChords(this.selectedKey(), this.scaleType());
  }

  get selectedChord(): Chord {
    return this.chords[this.selectedDegree()] ?? this.chords[0];
  }

  get activeProgressionChords(): Chord[] {
    const degrees = this.activeProgression();
    return degrees ? transposeProgression(degrees, this.selectedKey(), this.scaleType()) : [];
  }

  getRelativeMinor(key: string): string {
    return relativeMinor(key);
  }

  selectKey(key: string): void {
    this.selectedKey.set(key);
    this.selectedDegree.set(0);
    this.activeProgression.set(null);
  }

  selectChord(degree: number): void {
    this.selectedDegree.set(degree);
  }

  setScale(type: ScaleType): void {
    this.scaleType.set(type);
    this.selectedDegree.set(0);
    this.activeProgression.set(null);
  }

  setFilter(filter: string): void {
    const map: Record<string, 'All' | 'Tonic' | 'Predominant' | 'Dominant'> = {
      All: 'All', Todos: 'All', Tonic: 'Tonic', Tônica: 'Tonic', Predominant: 'Predominant', Predominante: 'Predominant', Dominant: 'Dominant', Dominante: 'Dominant',
    };
    this.activeFilter.set(map[filter] ?? 'All');
  }

  isChordVisible(chord: Chord): boolean {
    return this.activeFilter() === 'All' || chord.function === this.activeFilter();
  }

  isTransitionVisible(edge: HarmonicTransition): boolean {
    return this.isChordVisible(this.chords[edge.from]) && this.isChordVisible(this.chords[edge.to]);
  }

  selectProgression(degrees: number[]): void {
    this.activeProgression.set([...degrees]);
  }

  resetView(): void {
    this.selectedDegree.set(0);
    this.activeFilter.set('All');
    this.activeProgression.set(null);
  }

  transitionClass(edge: HarmonicTransition): string {
    if (this.activeProgression()) {
      const path = this.activeProgression()!;
      const index = path.indexOf(edge.from);
      return index >= 0 && path[index + 1] === edge.to ? 'is-progress-path' : '';
    }
    const selected = this.selectedDegree();
    if (edge.from === selected) return 'is-outgoing';
    if (edge.to === selected) return 'is-incoming';
    return '';
  }

  getEdgeStart(edge: HarmonicTransition): { x: number; y: number } {
    return this.getEdgePoint(edge, true);
  }

  getEdgeEnd(edge: HarmonicTransition): { x: number; y: number } {
    return this.getEdgePoint(edge, false);
  }

  private getEdgePoint(edge: HarmonicTransition, atStart: boolean): { x: number; y: number } {
    const from = this.graphPositions[edge.from];
    const to = this.graphPositions[edge.to];
    const deltaX = to.x - from.x;
    const deltaY = to.y - from.y;
    const length = Math.hypot(deltaX, deltaY) || 1;
    const unitX = deltaX / length;
    const unitY = deltaY / length;
    const offset = 46;
    return atStart
      ? { x: from.x + unitX * offset, y: from.y + unitY * offset }
      : { x: to.x - unitX * offset, y: to.y - unitY * offset };
  }

  edgePosition(edge: HarmonicTransition, axis: 'x' | 'y'): number {
    const from = this.graphPositions[edge.from];
    const to = this.graphPositions[edge.to];
    return axis === 'x' ? (from.x + to.x) / 2 : (from.y + to.y) / 2;
  }

  functionCount(filter: 'Tonic' | 'Predominant' | 'Dominant'): number {
    return this.chords.filter(chord => chord.function === filter).length;
  }

  getFilterLabel(filter: string): string {
    const key = ({ All: 'all', Tonic: 'tonic', Predominant: 'predominant', Dominant: 'dominant' } as Record<string, string>)[filter] ?? 'all';
    return this.i18n.translate(key);
  }

  getScaleLabel(): string {
    return this.i18n.translate(this.scaleType() === 'Major' ? 'major' : 'naturalMinor');
  }

  getFunctionLabel(functionName: 'Tonic' | 'Predominant' | 'Dominant'): string {
    const key = { Tonic: 'tonic', Predominant: 'predominant', Dominant: 'dominant' }[functionName];
    return this.i18n.translate(key);
  }

  setLocale(locale: 'pt-BR' | 'en-US'): void {
    this.i18n.setLocale(locale);
    this.setNoteNaming(locale === 'pt-BR' ? 'solfege' : 'letters');
  }

  setNoteNaming(naming: 'letters' | 'solfege'): void {
    this.noteNaming.set(naming);
    localStorage.setItem('harmonic-atlas.note-naming', naming);
  }

  formatNoteName(note: string): string {
    if (this.noteNaming() === 'letters') return note;
    const names: Record<string, string> = {
      C: 'Dó', 'C#': 'Dó♯', Db: 'Ré♭', D: 'Ré', 'D#': 'Ré♯', Eb: 'Mi♭',
      E: 'Mi', F: 'Fá', 'F#': 'Fá♯', Gb: 'Sol♭', G: 'Sol', 'G#': 'Sol♯', Ab: 'Lá♭',
      A: 'Lá', 'A#': 'Lá♯', Bb: 'Si♭', B: 'Si',
    };
    return names[note] ?? note;
  }

  formatChordName(chordName: string): string {
    const root = Object.keys({ C: 1, 'C#': 1, Db: 1, D: 1, 'D#': 1, Eb: 1, E: 1, F: 1, 'F#': 1, Gb: 1, G: 1, 'G#': 1, Ab: 1, A: 1, 'A#': 1, Bb: 1, B: 1 })
      .sort((a, b) => b.length - a.length)
      .find(note => chordName.startsWith(note));
    if (!root) return chordName;
    return this.formatNoteName(root) + chordName.slice(root.length);
  }

  getInitialNoteNaming(): 'letters' | 'solfege' {
    const saved = localStorage.getItem('harmonic-atlas.note-naming');
    if (saved === 'letters' || saved === 'solfege') return saved;
    return localStorage.getItem('harmonic-atlas.locale') === 'en-US' ? 'letters' : 'solfege';
  }

  getRelationshipLabel(relationship: string): string {
    if (this.i18n.locale() === 'pt-BR') return relationship;
    const labels: Record<string, string> = {
      'Movimento subdominante': 'Subdominant movement',
      'Tônica para predominante': 'Tonic to predominant',
      'Cadência principal': 'Primary cadence',
      'Predominante para dominante': 'Predominant to dominant',
      'Resolução autêntica': 'Authentic resolution',
      'Resolução deceptiva': 'Deceptive resolution',
      'Movimento pelo ciclo de quintas': 'Circle of fifths motion',
      'Resolução da sensível': 'Leading-tone resolution',
    };
    return labels[relationship] ?? relationship;
  }
}
