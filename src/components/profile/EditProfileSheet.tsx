import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Sheet } from '@/components/Sheet';
import { TextField } from '@/components/TextField';
import { parseDateKey } from '@/domain/dates';
import { LIMITS } from '@/domain/limits';
import { DISPLAY_NAME_MAX, type PersonalData } from '@/services/profile';
import { color, font, space } from '@/theme';

type Props = {
  visible: boolean;
  initial: PersonalData;
  onSave: (data: PersonalData) => void;
  onClose: () => void;
  now: Date;
};

/** "Editar perfil": nombre, altura y fecha de nacimiento (las dos últimas, opcionales). */
export function EditProfileSheet({ visible, initial, onSave, onClose, now }: Props) {
  const [name, setName] = useState(initial.displayName);
  const [height, setHeight] = useState(initial.heightCm?.toString() ?? '');
  const [birth, setBirth] = useState(initial.birthDate ?? '');

  const heightCm = height.trim() === '' ? null : Number(height);
  const heightOk =
    heightCm === null ||
    (Number.isInteger(heightCm) &&
      heightCm >= LIMITS.heightCm.min &&
      heightCm <= LIMITS.heightCm.max);
  const birthDate = birth.trim() === '' ? null : birth.trim();
  const birthParsed = birthDate === null ? null : parseDateKey(birthDate);
  const birthOk = birthDate === null || (birthParsed !== null && birthParsed < now);
  const nameOk = name.trim().length > 0;

  const save = () => {
    if (!nameOk || !heightOk || !birthOk) return;
    onSave({ displayName: name, heightCm, birthDate });
  };

  return (
    <Sheet visible={visible} title="Editar perfil" onClose={onClose}>
      <View style={styles.form}>
        <Text style={styles.label}>Nombre</Text>
        <TextField value={name} onChangeText={setName} maxLength={DISPLAY_NAME_MAX} />

        <Text style={styles.label}>Altura (cm)</Text>
        <TextField
          value={height}
          onChangeText={setHeight}
          keyboardType="number-pad"
          placeholder="178"
          maxLength={3}
        />
        {!heightOk && (
          <Text style={styles.error}>
            Entre {LIMITS.heightCm.min} y {LIMITS.heightCm.max} cm, sin decimales.
          </Text>
        )}

        <Text style={styles.label}>Fecha de nacimiento</Text>
        <TextField
          value={birth}
          onChangeText={setBirth}
          keyboardType="numbers-and-punctuation"
          placeholder="AAAA-MM-DD, p. ej. 2000-06-15"
          maxLength={10}
        />
        {!birthOk && <Text style={styles.error}>Escríbela como 2000-06-15.</Text>}

        <View style={styles.save}>
          <Button title="Guardar" onPress={save} disabled={!nameOk || !heightOk || !birthOk} />
        </View>
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  form: { gap: space.sm },
  label: { color: color.textMuted, fontSize: font.caption, marginTop: space.sm },
  error: { color: color.down, fontSize: font.caption },
  save: { marginTop: space.lg },
});
