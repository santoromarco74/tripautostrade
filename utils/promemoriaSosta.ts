import type { ServiceArea } from '../data/serviceAreas';

/**
 * Regole del promemoria «Com'era la sosta?».
 *
 * Solo logica pura (niente React né storage). La posizione dell'utente non
 * viene mai salvata: serve solo a stimare da quando ha senso chiedere.
 */
export interface SostaInSospeso {
  area: ServiceArea;
  /** Quando l'utente ha aperto il navigatore (epoch ms) */
  avviataIl: number;
  /** Prima di questo momento è probabilmente ancora in viaggio (epoch ms) */
  mostraDa: number;
}

const MINUTO = 60 * 1000;
const VIAGGIO_MINIMO = 20 * MINUTO;
const DURATA_SOSTA = 15 * MINUTO;
/** Dopo una settimana il ricordo della sosta non è più affidabile */
const SCADENZA = 7 * 24 * 60 * MINUTO;

// Dalla distanza in linea d'aria al tempo di guida: strada più lunga del 20%
// circa, percorsa a 100 km/h di media
const FATTORE_STRADA = 1.2;
const VELOCITA_KMH = 100;

export function creaSosta(area: ServiceArea, distanzaKm: number, adesso: number): SostaInSospeso {
  const viaggio = ((distanzaKm * FATTORE_STRADA) / VELOCITA_KMH) * 60 * MINUTO;
  return {
    area,
    avviataIl: adesso,
    mostraDa: adesso + Math.max(viaggio, VIAGGIO_MINIMO) + DURATA_SOSTA,
  };
}

export function statoSosta(
  sosta: SostaInSospeso,
  adesso: number,
): 'in viaggio' | 'da chiedere' | 'scaduta' {
  // La scadenza parte da mostraDa, così un viaggio lungo non la accorcia
  if (adesso > sosta.mostraDa + SCADENZA) return 'scaduta';
  // Orologio del telefono spostato indietro: il dato non è più affidabile
  if (adesso < sosta.avviataIl) return 'scaduta';
  return adesso >= sosta.mostraDa ? 'da chiedere' : 'in viaggio';
}

/** Legge il valore salvato; `null` se assente, corrotto o di un altro formato. */
export function leggiSosta(json: string | null): SostaInSospeso | null {
  if (!json) return null;
  try {
    const s = JSON.parse(json);
    const valida =
      s?.area?.id != null &&
      typeof s.area.name === 'string' &&
      Number.isFinite(s.avviataIl) &&
      Number.isFinite(s.mostraDa);
    return valida ? (s as SostaInSospeso) : null;
  } catch {
    return null;
  }
}
