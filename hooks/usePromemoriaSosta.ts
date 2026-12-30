import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useNetworkState } from 'expo-network';
import * as Updates from 'expo-updates';
import { useAuth } from '../context/AuthContext';
import { useReviews } from '../context/ReviewsContext';
import type { ServiceArea } from '../data/serviceAreas';
import { creaSosta, leggiSosta, SostaInSospeso, statoSosta } from '../utils/promemoriaSosta';

const STORAGE_KEY = '@sosta_in_sospeso';

/**
 * Ricorda l'ultima area verso cui l'utente ha aperto il navigatore e la
 * restituisce in `areaDaRecensire` quando è ora di chiedere com'era la sosta.
 * Resta tutto sul dispositivo.
 *
 * Il promemoria sparisce quando l'utente recensisce l'area, lo rifiuta o
 * passa una settimana. Aprire il form (o il login) non basta a chiuderlo:
 * chi si interrompe a metà lo ritrova.
 */
export function usePromemoriaSosta() {
  const { user } = useAuth();
  const { recensioni } = useReviews();
  const [sosta, setSosta] = useState<SostaInSospeso | null>(null);

  // Offline non si può pubblicare; inoltre OfflineBanner e UpdateBanner
  // occupano lo stesso punto dello schermo e coprirebbero i bottoni
  const rete = useNetworkState();
  const { isDownloading, isUpdatePending } = Updates.useUpdates();
  const inPausa =
    rete.isConnected === false ||
    rete.isInternetReachable === false ||
    isDownloading ||
    isUpdatePending;

  const dimentica = useCallback(() => {
    setSosta(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  }, []);

  const controlla = useCallback(async () => {
    try {
      const salvata = leggiSosta(await AsyncStorage.getItem(STORAGE_KEY));
      const stato = salvata && statoSosta(salvata, Date.now());
      if (stato === 'scaduta') dimentica();
      else setSosta(stato === 'da chiedere' ? salvata : null);
    } catch {
      // Storage non leggibile: nessun promemoria, l'app funziona lo stesso
    }
  }, [dimentica]);

  // Al focus della schermata e al ritorno dal navigatore esterno
  useFocusEffect(
    useCallback(() => {
      controlla();
      const sub = AppState.addEventListener('change', (stato) => {
        if (stato === 'active') controlla();
      });
      return () => sub.remove();
    }, [controlla])
  );

  const haRecensito = useCallback(
    (area: ServiceArea) =>
      !!user && recensioni.some((r) => r.userId === user.id && r.areaId === String(area.id)),
    [user, recensioni]
  );

  const giaRecensita = sosta !== null && haRecensito(sosta.area);
  useEffect(() => {
    if (giaRecensita) dimentica();
  }, [giaRecensita, dimentica]);

  const ricorda = useCallback(
    (area: ServiceArea, distanzaKm: number) => {
      if (haRecensito(area)) return;
      setSosta(null);
      AsyncStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(creaSosta(area, distanzaKm, Date.now()))
      ).catch(() => {});
    },
    [haRecensito]
  );

  return {
    areaDaRecensire: sosta && !giaRecensita && !inPausa ? sosta.area : null,
    ricorda,
    dimentica,
  };
}
