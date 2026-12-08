import type { CSSProperties } from 'react'

const KEYS = ['bgA', 'bgB', 'bgDeep', 'glow', 'ink', 'sub', 'esp', 'gold', 'burnt', 'tip', 'pale', 'sh', 'disc', 'keyInk', 'hexS'] as const
export type ThemeVars = Record<(typeof KEYS)[number], string>

const RAW = `Glacier 9AA8BD E2E8F1 6F7F99 F2F6FB 1E2A44 3E4E6A 1E2A44 A9C3E6 5E7690 7FA6D6 EEF2F8 1E2A44 EAF0F7 1E2A44 1E2A44
Aqua 7DB4D6 DDEFF8 4C8DB8 F0FAFF 12304A 2D5470 12304A 6FE0DE 1E6E74 3CC1C0 EAF6FC 12304A E6F4FA 12304A 12304A
Olive BFAF78 EFE6C6 9A8A50 FBF6E2 33300F 57532A 33300F D9D08A 5F6A2E A3B04E F8F3DE 3D3510 F3EEDB 33300F 33300F
Volt 2B2D2A 4A4D47 1A1B19 5E625A F1F0E6 B9BBAE 1E1E1E C8F04A C8F04A C8F04A E4F5A8 000000 ECEDE6 1E1E1E C8F04A
Sandstone D2A47A F4DEC4 B07E52 FFF0DE 3B2416 6A4630 3B2416 E8BE8C 7A4A2A C98A55 FBEBDA 5A3418 F6ECE2 3B2416 3B2416
Ember EC8961 FBCDAA CD5C34 FFE2C8 2A1A14 5A3426 3A1D0E F6A35C C2461A FF8A3C FCE4D4 78280E F4E9E2 2A1A14 3A1D0E
Coral E9705F FCCBC0 C94A3C FFE4DC 4A1410 7A2C24 4A1410 FF9C88 B8322A FF6F5B FDE3DC 7A1E14 FAEAE6 4A1410 4A1410
Rose E99CB1 FBDDE6 CC6F8A FFF0F4 4A1626 7A3A4E 4A1626 F7A9BE D0607A E57D98 FDEAF0 6E2238 FBEFF3 4A1626 4A1626
Burgundy B5586B EDB5C0 8E3446 F8DDE3 3A0E18 5E2232 3A0E18 F3C3C8 6E1F2E D9707F F6DCE1 4A0E1C F6E8EB 3A0E18 3A0E18
Lavender AA97DD E8DFF8 8670C4 F6F1FF 2A1E52 4C3E7A 2A1E52 C9B8F2 6A4FB8 9A80E0 F1ECFC 2A1E52 F1ECFA 2A1E52 2A1E52
Navy 22305E 3E5191 141D3E 5468A8 F4EFE2 B9C0D8 1D2C5A F4C430 F4C430 F4C430 F4D35E 05091A E9ECF4 1D2C5A F4C430
Panda A9A9A9 EFEFEF 858585 FFFFFF 151515 444444 151515 E6E6E6 151515 5A5A5A F4F4F4 111111 F2F2F2 151515 151515`

export const THEMES: { name: string; vars: ThemeVars }[] = RAW.split('\n').map((line) => {
  const [name, ...hex] = line.trim().split(/\s+/)
  return { name, vars: Object.fromEntries(KEYS.map((k, i) => [k, `#${hex[i]}`])) as ThemeVars }
})

/** 11 SPBU contoh Samarinda: tema tetap, SPBU pertama = Ember (oranye merek). */
const FIXED: Record<string, number> = {
  '61.751.01': 5, '61.751.02': 1, '64.751.03': 9, '64.751.09': 6, '64.751.11': 0,
  '64.751.14': 4, '64.751.16': 10, '64.751.18': 7, '64.751.19': 3, '64.751.22': 8, '64.751.23': 11,
}

/** Tema stabil per SPBU; SPBU di luar daftar memakai hash kode, sama di hero, kartu, dan detail. */
export function themeFor(station: { code?: string | null; id: string }): number {
  const key = station.code ?? station.id
  if (key in FIXED) return FIXED[key]
  let h = 0
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0
  return h % THEMES.length
}

export function themeStyle(index: number): CSSProperties {
  const vars = THEMES[index % THEMES.length].vars
  return Object.fromEntries(KEYS.map((k) => [`--${k}`, vars[k]])) as CSSProperties
}
