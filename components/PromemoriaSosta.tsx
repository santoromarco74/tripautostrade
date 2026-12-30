import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/Colors';

interface Props {
  nomeArea: string;
  onScrivi: () => void;
  onRifiuta: () => void;
  /** Altezza della card, per spostare ciò che le sta sopra */
  onAltezza: (altezza: number) => void;
}

// Circa il 70% delle aree nel DB ha solo questo nome generico
const NOME_GENERICO = 'Area di Servizio';

/**
 * Card in fondo alla mappa che chiede com'era l'area verso cui l'utente ha
 * navigato. Non è un modale: può comparire mentre qualcuno è ancora in
 * viaggio, quindi non deve mai bloccare la mappa.
 */
export default function PromemoriaSosta({ nomeArea, onScrivi, onRifiuta, onAltezza }: Props) {
  return (
    <View style={styles.card} onLayout={(e) => onAltezza(e.nativeEvent.layout.height)}>
      <Text style={styles.titolo}>Com'era la sosta?</Text>
      <Text style={styles.testo}>
        Hai navigato verso{' '}
        {nomeArea === NOME_GENERICO ? (
          "un'area di servizio"
        ) : (
          <Text style={styles.nome}>{nomeArea}</Text>
        )}
        . Se ti sei fermato, bastano due righe per aiutare chi passa dopo di te.
      </Text>
      <View style={styles.bottoni}>
        <TouchableOpacity
          style={[styles.bottone, styles.secondario]}
          onPress={onRifiuta}
          accessibilityRole="button"
        >
          <Text style={styles.testoSecondario}>No, grazie</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.bottone, styles.primario]}
          onPress={onScrivi}
          accessibilityRole="button"
        >
          <Text style={styles.testoPrimario}>Scrivi com'era</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 16,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  titolo: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  testo: {
    fontSize: 14,
    lineHeight: 20,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  nome: {
    fontWeight: '700',
    color: Colors.text,
  },
  bottoni: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  bottone: {
    flex: 1,
    minHeight: 48,
    borderRadius: 28,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primario: {
    backgroundColor: Colors.primary,
  },
  secondario: {
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  testoPrimario: {
    color: Colors.surface,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  testoSecondario: {
    color: Colors.primary,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
});
