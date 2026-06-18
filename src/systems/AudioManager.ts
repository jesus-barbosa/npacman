import Phaser from 'phaser';
import { Howl } from 'howler';
import { getSettings, saveSettings, GameSettings } from '../utils/storage';

export class AudioManager {
  private scene: Phaser.Scene;
  private settings: GameSettings;
  private sounds: Map<string, Howl> = new Map();
  private sirenSound: Howl | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.settings = getSettings();
  }

  init(): void {
    this.createSounds();
    this.applySettings();
  }

  private createSounds(): void {
    this.createTone('waka', 440, 0.1, 'square');
    this.createTone('power-pellet', 200, 0.3, 'sine');
    this.createTone('ghost-eaten', 880, 0.2, 'square');
    this.createTone('death', 200, 0.5, 'sawtooth');
    this.createTone('fruit-eaten', 660, 0.15, 'sine');
    this.createTone('extra-life', 523, 0.3, 'sine');
    this.createTone('game-over', 150, 1.0, 'sawtooth');
    this.createTone('level-complete', 440, 0.5, 'sine');
    this.createTone('start-game', 523, 0.8, 'square');
    this.createTone('power-up-activated', 660, 0.2, 'sine');
    this.createTone('shield-hit', 330, 0.3, 'triangle');
    this.createTone('teleport', 880, 0.2, 'sine');

    this.sirenSound = this.createLoopingTone('siren', 100, 'sine');
  }

  private createTone(name: string, freq: number, duration: number, type: OscillatorType): Howl {
    const sampleRate = 44100;
    const numSamples = Math.floor(sampleRate * duration);
    const buffer = new Float32Array(numSamples);

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      const envelope = 1 - (i / numSamples);
      let sample = 0;

      switch (type) {
        case 'square':
          sample = Math.sign(Math.sin(2 * Math.PI * freq * t)) * 0.5;
          break;
        case 'sine':
          sample = Math.sin(2 * Math.PI * freq * t);
          break;
        case 'sawtooth':
          sample = 2 * (freq * t - Math.floor(freq * t + 0.5));
          break;
        case 'triangle':
          sample = 2 * Math.abs(2 * (freq * t - Math.floor(freq * t + 0.5))) - 1;
          break;
        default:
          sample = Math.sin(2 * Math.PI * freq * t);
      }

      buffer[i] = sample * envelope * 0.3;
    }

    const audioContext = new AudioContext();
    const audioBuffer = audioContext.createBuffer(1, numSamples, sampleRate);
    audioBuffer.getChannelData(0).set(buffer);

    const wavBuffer = this.audioBufferToWav(audioBuffer);
    const blob = new Blob([wavBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);

    const howl = new Howl({
      src: [url],
      volume: this.settings.soundVolume,
    });

    this.sounds.set(name, howl);
    return howl;
  }

  private createLoopingTone(name: string, freq: number, type: OscillatorType): Howl {
    const sampleRate = 44100;
    const duration = 2;
    const numSamples = Math.floor(sampleRate * duration);
    const buffer = new Float32Array(numSamples);

    for (let i = 0; i < numSamples; i++) {
      const t = i / sampleRate;
      let sample = 0;

      const modFreq = freq + Math.sin(2 * Math.PI * 0.5 * t) * 20;

      switch (type) {
        case 'sine':
          sample = Math.sin(2 * Math.PI * modFreq * t);
          break;
        default:
          sample = Math.sin(2 * Math.PI * modFreq * t);
      }

      buffer[i] = sample * 0.15;
    }

    const audioContext = new AudioContext();
    const audioBuffer = audioContext.createBuffer(1, numSamples, sampleRate);
    audioBuffer.getChannelData(0).set(buffer);

    const wavBuffer = this.audioBufferToWav(audioBuffer);
    const blob = new Blob([wavBuffer], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);

    const howl = new Howl({
      src: [url],
      loop: true,
      volume: this.settings.musicVolume * 0.3,
    });

    this.sounds.set(name, howl);
    return howl;
  }

  private audioBufferToWav(buffer: AudioBuffer): ArrayBuffer {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1;
    const bitDepth = 16;

    const bytesPerSample = bitDepth / 8;
    const blockAlign = numChannels * bytesPerSample;

    const data = buffer.getChannelData(0);
    const dataLength = data.length * bytesPerSample;
    const bufferLength = 44 + dataLength;

    const arrayBuffer = new ArrayBuffer(bufferLength);
    const view = new DataView(arrayBuffer);

    this.writeString(view, 0, 'RIFF');
    view.setUint32(4, bufferLength - 8, true);
    this.writeString(view, 8, 'WAVE');
    this.writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, format, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitDepth, true);
    this.writeString(view, 36, 'data');
    view.setUint32(40, dataLength, true);

    let offset = 44;
    for (let i = 0; i < data.length; i++) {
      const sample = Math.max(-1, Math.min(1, data[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7FFF, true);
      offset += 2;
    }

    return arrayBuffer;
  }

  private writeString(view: DataView, offset: number, str: string): void {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  play(name: string, volume?: number): void {
    if (this.settings.muted) return;
    const sound = this.sounds.get(name);
    if (sound) {
      sound.volume(volume ?? this.settings.soundVolume);
      sound.play();
    }
  }

  stop(name: string): void {
    const sound = this.sounds.get(name);
    if (sound) {
      sound.stop();
    }
  }

  playSiren(): void {
    if (this.settings.muted) return;
    this.sirenSound?.play();
  }

  stopSiren(): void {
    this.sirenSound?.stop();
  }

  setSoundVolume(volume: number): void {
    this.settings.soundVolume = volume;
    saveSettings({ soundVolume: volume });
    this.applySettings();
  }

  setMusicVolume(volume: number): void {
    this.settings.musicVolume = volume;
    saveSettings({ musicVolume: volume });
    this.applySettings();
  }

  toggleMute(): void {
    this.settings.muted = !this.settings.muted;
    saveSettings({ muted: this.settings.muted });
    this.applySettings();
  }

  isMuted(): boolean {
    return this.settings.muted;
  }

  getSettings(): GameSettings {
    return { ...this.settings };
  }

  private applySettings(): void {
    this.sounds.forEach((sound) => {
      if (sound.loop()) {
        sound.volume(this.settings.muted ? 0 : this.settings.musicVolume * 0.3);
      } else {
        sound.volume(this.settings.muted ? 0 : this.settings.soundVolume);
      }
    });
  }

  destroy(): void {
    this.sounds.forEach((sound) => {
      sound.unload();
    });
    this.sounds.clear();
  }
}
