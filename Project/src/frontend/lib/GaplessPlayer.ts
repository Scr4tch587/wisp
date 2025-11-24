import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import { savePcmToWav } from '@/lib/audioUtils';

interface QueuedSound {
  sound?: Audio.Sound;
  fileUri: string;
  id: number;
  loadingPromise?: Promise<Audio.Sound>;
}

export class GaplessPlayer {
  private chunkBuffer: string[] = [];
  private soundQueue: QueuedSound[] = [];
  public isPlaying: boolean = false;
  private isProcessing: boolean = false;
  private flushPending: boolean = false;
  private sampleRate: number;
  private minBatchSize: number;
  private logger: (msg: string) => void;
  private soundCounter: number = 0;
  private currentSoundItem: QueuedSound | null = null;
  public onIsPlayingChange: ((isPlaying: boolean) => void) | null = null;

  constructor(sampleRate: number = 24000, minBatchSize: number = 3, logger?: (msg: string) => void) {
    this.sampleRate = sampleRate;
    this.minBatchSize = minBatchSize;
    this.logger = logger || console.log;
  }

  private setIsPlaying(value: boolean) {
    if (this.isPlaying !== value) {
        this.isPlaying = value;
        if (this.onIsPlayingChange) {
            this.onIsPlayingChange(value);
        }
    }
  }

  /**
   * Add a PCM16LE base64 chunk to the buffer
   */
  public addChunk(chunk: string) {
    this.chunkBuffer.push(chunk);
    this.logger(`[GaplessPlayer] Added chunk. Buffer size: ${this.chunkBuffer.length}`);
    this.processBuffer();
  }

  /**
   * Force processing of any remaining chunks in the buffer
   */
  public async flush() {
    this.logger('[GaplessPlayer] Flushing...');
    this.flushPending = true;
    await this.processBuffer(true);
  }

  /**
   * Process buffered chunks into a Sound object
   */
  private async processBuffer(force: boolean = false) {
    if (this.isProcessing) {
        this.logger('[GaplessPlayer] Already processing, skipping...');
        return;
    }
    
    // Wait until we have enough chunks to make it worth creating a file
    // ALWAYS wait for minBatchSize unless forced (to ensure decent segment length)
    if (!force && !this.flushPending && this.chunkBuffer.length < this.minBatchSize) {
      return;
    }

    if (this.chunkBuffer.length === 0) {
      this.flushPending = false;
      return;
    }

    this.isProcessing = true;

    try {
      // Take all available chunks
      const chunksToProcess = [...this.chunkBuffer];
      this.chunkBuffer = [];
      
      this.logger(`[GaplessPlayer] Processing ${chunksToProcess.length} chunks...`);

      // Concatenate chunks
      const combinedBinary = chunksToProcess.map(c => atob(c)).join('');
      const combinedBase64 = btoa(combinedBinary);

      // Save to file
      const fileUri = await savePcmToWav(combinedBase64, this.sampleRate);

      // Don't pre-load sound to save memory/resources
      const id = ++this.soundCounter;
      this.soundQueue.push({ fileUri, id });
      this.logger(`[GaplessPlayer] Enqueued sound #${id}. Queue size: ${this.soundQueue.length}`);
      
      // Trigger playback if not already playing
      if (!this.isPlaying) {
        this.logger('[GaplessPlayer] Not playing, starting playback...');
        this.playNext();
      } else {
        this.logger('[GaplessPlayer] Already playing, sound queued.');
      }

    } catch (error) {
      this.logger(`[GaplessPlayer] ❌ Error processing audio buffer: ${error}`);
    } finally {
      this.isProcessing = false;
      
      // If more chunks arrived while processing, check again
      // If flush is pending, force processing of whatever is left
      if (this.chunkBuffer.length >= this.minBatchSize || (this.flushPending && this.chunkBuffer.length > 0)) {
        // Use setTimeout to break the call stack and allow other events to process
        setTimeout(() => this.processBuffer(this.flushPending), 0);
      } else if (this.chunkBuffer.length === 0) {
        this.flushPending = false;
      }
    }
  }

  /**
   * Play the next sound in the queue
   */
  private async playNext() {
    if (this.isPlaying) {
        this.logger('[GaplessPlayer] playNext called but already playing');
        return;
    }
    
    if (this.soundQueue.length === 0) {
      this.logger('[GaplessPlayer] Queue empty, playback stopped');
      this.setIsPlaying(false);
      this.currentSoundItem = null;
      return;
    }

    this.setIsPlaying(true);
    const item = this.soundQueue.shift();

    if (!item) {
      this.setIsPlaying(false);
      this.currentSoundItem = null;
      return;
    }

    // Keep a reference to prevent Garbage Collection
    this.currentSoundItem = item;

    try {
      this.logger(`[GaplessPlayer] Loading sound #${item.id}`);
      
      // Load sound JIT (Just-In-Time) or use pre-loaded promise
      if (!item.sound) {
        if (item.loadingPromise) {
            this.logger(`[GaplessPlayer] Waiting for pre-load of #${item.id}...`);
            item.sound = await item.loadingPromise;
        } else {
            const { sound } = await Audio.Sound.createAsync({ uri: item.fileUri });
            item.sound = sound;
        }
      }

      // Setup completion listener BEFORE playing
      item.sound.setOnPlaybackStatusUpdate(async (status) => {
        if (status.isLoaded && status.didJustFinish) {
          this.logger(`[GaplessPlayer] Sound #${item.id} finished`);
          
          // Cleanup in background
          this.cleanupSound(item);
          
          this.isPlaying = false;
          this.currentSoundItem = null;
          // Immediately try to play next
          this.playNext();
        } else if (!status.isLoaded && 'error' in status) {
             this.logger(`[GaplessPlayer] Error in playback status for #${item.id}: ${status.error}`);
             this.isPlaying = false;
             this.currentSoundItem = null;
             this.playNext();
        }
      });

      // Start playback
      this.logger(`[GaplessPlayer] ▶️ Playing sound #${item.id}`);
      await item.sound.playAsync();

      // Pre-load next sound
      this.preloadNext();

    } catch (error) {
      this.logger(`[GaplessPlayer] ❌ Error playing sound #${item.id}: ${error}`);
      this.isPlaying = false;
      this.currentSoundItem = null;
      this.playNext();
    }
  }

  private async preloadNext() {
      if (this.soundQueue.length > 0) {
          const nextItem = this.soundQueue[0];
          if (!nextItem.sound && !nextItem.loadingPromise) {
              this.logger(`[GaplessPlayer] Pre-loading sound #${nextItem.id}...`);
              nextItem.loadingPromise = Audio.Sound.createAsync({ uri: nextItem.fileUri })
                  .then(({ sound }) => sound)
                  .catch(err => {
                      this.logger(`[GaplessPlayer] Failed to pre-load #${nextItem.id}: ${err}`);
                      return undefined as any;
                  });
          }
      }
  }

  private async cleanupSound(item: QueuedSound) {
      try {
          if (item.sound) {
            await item.sound.unloadAsync();
          }
          await FileSystem.deleteAsync(item.fileUri, { idempotent: true });
          // this.logger(`[GaplessPlayer] Cleaned up sound #${item.id}`);
      } catch (error) {
          this.logger(`[GaplessPlayer] Error cleaning up sound #${item.id}: ${error}`);
      }
  }

  /**
   * Reset the player and clear queues
   */
  public async reset() {
    this.logger('[GaplessPlayer] Resetting player...');
    this.chunkBuffer = [];
    
    // Stop current sound if playing
    if (this.currentSoundItem && this.currentSoundItem.sound) {
        try {
            await this.currentSoundItem.sound.stopAsync();
            await this.currentSoundItem.sound.unloadAsync();
            await FileSystem.deleteAsync(this.currentSoundItem.fileUri, { idempotent: true });
        } catch (e) {
            console.warn('Error cleaning up current sound:', e);
        }
        this.currentSoundItem = null;
    }

    // Unload all queued sounds
    while (this.soundQueue.length > 0) {
      const item = this.soundQueue.shift();
      if (item) {
        try {
          if (item.sound) {
            await item.sound.unloadAsync();
          }
          await FileSystem.deleteAsync(item.fileUri, { idempotent: true });
        } catch (e) {
          console.warn('Error cleaning up sound:', e);
        }
      }
    }
    
    this.isPlaying = false;
    this.isProcessing = false;
    this.soundCounter = 0;
  }
}
