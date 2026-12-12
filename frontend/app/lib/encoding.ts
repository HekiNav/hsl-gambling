
export const encodingConfig: EncodingConfig<"lat" | "lng" | "time" | "speed" | "heading" | "delay"> = {
  lat: {
    scale: 1e5
  },
  lng: {
    scale: 1e5
  },
  heading: {
    scale: 1,
    wrap: 360
  },
  speed: {
    scale: 10
  },
  time: {
    scale: 1
  },
  delay: {
    scale: 1
  }
}

export type Decoded<C = EncodingConfig<"">> = Record<keyof C, number>

/**
 * eee
 */
export type EncodingConfig<T extends string> = Record<T, EncodingOptions>

export interface EncodingOptions {
    scale: number,
    wrap?: number
}

function mod(n: number, m: number) {
    return ((n % m) + m) % m
}

export function encode<T extends string>(points: Record<T, number>[], config: EncodingConfig<T>): string {
    const prev = Object.keys(config).reduce<Record<T, number>>((p, c) => ({ ...p, [c]: 0 }), {} as any);
    let out = '';
    for (const p of points) {
        Object.entries<EncodingOptions>(config).forEach(([key, { scale, wrap }]) => {
            const value = Math.round(p[key as T] * scale);
            let delta = value - prev[key as T]
            if (wrap) {
                const m = wrap * scale
                delta = mod(delta + m / 2, m) - m / 2
            }
            out += encodeNumber(delta);
            prev[key as T] = value;
        });
    }
    return out;
}

export function decode<T extends string>(str: string, config: EncodingConfig<T>): Record<T, number>[] {
    const prev = Object.keys(config).reduce<Record<T, number>>((p, c) => ({ ...p, [c]: 0 }), {} as any)
    const points = []
    let pos = 0

    function decodeNumber() {
        let result = 0, mult = 1, chunk
        do {
            chunk = str.charCodeAt(pos++) - 63
            result += (chunk % 32) * mult
            mult *= 32;
        } while (chunk >= 32);
        return result % 2 ? -(result + 1) / 2 : result / 2
    }

    while (pos < str.length) {
        const p: Record<T, number> = {} as never
        Object.entries<EncodingOptions>(config).forEach(([key, { scale, wrap }]) => {
            prev[key as T] += decodeNumber();
            if (wrap) prev[key as T] = mod(prev[key as T], wrap * scale);
            p[key as T] = prev[key as T] / scale;
        });
        points.push(p);
    }
    return points;
}

function encodeNumber(n: number) {
    let v = n < 0 ? -2 * n - 1 : 2 * n
    let out = ''
    while (v >= 32) {
        out += String.fromCharCode((v % 32) + 32 + 63)
        v = Math.floor(v / 32)
    }
    return out + String.fromCharCode(v + 63)
}