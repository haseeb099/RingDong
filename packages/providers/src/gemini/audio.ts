const MULAW_BIAS = 0x84;
const MULAW_CLIP = 32635;

function mulawDecodeSample(value: number): number {
  const mu = ~value & 0xff;
  const sign = mu & 0x80;
  const exponent = (mu >> 4) & 0x07;
  const mantissa = mu & 0x0f;
  let sample = ((mantissa << 3) + MULAW_BIAS) << exponent;
  sample -= MULAW_BIAS;
  return sign ? -sample : sample;
}

function mulawEncodeSample(sample: number): number {
  const sign = sample < 0 ? 0x80 : 0;
  let magnitude = Math.min(MULAW_CLIP, Math.abs(sample));
  magnitude += MULAW_BIAS;
  let exponent = 7;
  for (let mask = 0x4000; exponent > 0 && (magnitude & mask) === 0; mask >>= 1) exponent -= 1;
  const mantissa = (magnitude >> (exponent + 3)) & 0x0f;
  return ~(sign | (exponent << 4) | mantissa) & 0xff;
}

export function mulawToPcm16(mulaw: Buffer): Buffer {
  const pcm = Buffer.alloc(mulaw.length * 2);
  for (let i = 0; i < mulaw.length; i += 1) pcm.writeInt16LE(mulawDecodeSample(mulaw[i] ?? 0), i * 2);
  return pcm;
}

export function pcm16ToMulaw(pcm: Buffer): Buffer {
  const mulaw = Buffer.alloc(Math.floor(pcm.length / 2));
  for (let i = 0; i < mulaw.length; i += 1) mulaw[i] = mulawEncodeSample(pcm.readInt16LE(i * 2));
  return mulaw;
}

/** Repeats each 8 kHz sample so Gemini receives 16 kHz PCM. */
export function upsample8kTo16k(pcm8k: Buffer): Buffer {
  const samples = Math.floor(pcm8k.length / 2);
  const out = Buffer.alloc(samples * 4);
  for (let i = 0; i < samples; i += 1) {
    const sample = pcm8k.readInt16LE(i * 2);
    out.writeInt16LE(sample, i * 4);
    out.writeInt16LE(sample, i * 4 + 2);
  }
  return out;
}

/** Keeps every third 24 kHz sample so Twilio receives 8 kHz PCM. */
export function downsample24kTo8k(pcm24k: Buffer): Buffer {
  const samples = Math.floor(pcm24k.length / 2);
  const outSamples = Math.floor(samples / 3);
  const out = Buffer.alloc(outSamples * 2);
  for (let i = 0; i < outSamples; i += 1) out.writeInt16LE(pcm24k.readInt16LE(i * 6), i * 2);
  return out;
}

export function twilioMulawToGeminiPcm(mulaw: Buffer): Buffer {
  return upsample8kTo16k(mulawToPcm16(mulaw));
}

export function geminiPcmToTwilioMulaw(pcm24k: Buffer): Buffer {
  return pcm16ToMulaw(downsample24kTo8k(pcm24k));
}

export const GEMINI_SILENCE_16K_20MS = Buffer.alloc(16000 * 0.02 * 2);
