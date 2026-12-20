import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Star, X } from 'lucide-react-native';
import { apiFetch } from '@/lib/api';
import { COLORS, RADII } from '@/theme/theme';

type FeedbackCategory = 'ux' | 'deal_room' | 'verification' | 'bug' | 'feature_request';

const CATEGORIES: Array<{ id: FeedbackCategory; label: string }> = [
  { id: 'ux', label: 'App UX' },
  { id: 'deal_room', label: 'Deal Room' },
  { id: 'verification', label: 'Verification' },
  { id: 'bug', label: 'Bug Report' },
  { id: 'feature_request', label: 'Suggestion' },
];

export function FeedbackSheetMobile({
  visible,
  onClose,
  pagePath = '/',
  defaultCategory = 'ux',
}: {
  visible: boolean;
  onClose: () => void;
  pagePath?: string;
  defaultCategory?: FeedbackCategory;
}) {
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState<FeedbackCategory>(defaultCategory);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (comment.trim().length < 5) {
      Alert.alert('More Detail Needed', 'Please share at least 5 characters of feedback.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>('/feedback', {
        method: 'POST',
        body: JSON.stringify({
          rating,
          category,
          comment: comment.trim(),
          pagePath,
        }),
      });
      setComment('');
      onClose();
      Alert.alert('Thank You', res.message || 'Feedback saved for our product desk.');
    } catch (err) {
      Alert.alert('Submit Failed', err instanceof Error ? err.message : 'Unable to send feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Share Feedback</Text>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color={COLORS.ink} />
            </TouchableOpacity>
          </View>
          <Text style={styles.sub}>
            Rate your ResaleHub experience or flag any issue for our team.
          </Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((v) => (
              <TouchableOpacity
                key={v}
                onPress={() => setRating(v)}
                style={[styles.starBtn, v <= rating && styles.starBtnActive]}
              >
                <Star
                  size={18}
                  color={v <= rating ? COLORS.gold : COLORS.inkMuted}
                  fill={v <= rating ? COLORS.gold : 'transparent'}
                />
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.catRow}>
            {CATEGORIES.map((c) => {
              const active = category === c.id;
              return (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCategory(c.id)}
                  style={[styles.catChip, active && styles.catChipActive]}
                >
                  <Text style={[styles.catText, active && styles.catTextActive]}>
                    {c.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            value={comment}
            onChangeText={setComment}
            placeholder="Describe what worked cleanly or what needs attention..."
            placeholderTextColor={COLORS.inkMuted}
            multiline
            style={styles.input}
          />

          <TouchableOpacity
            disabled={submitting}
            onPress={handleSubmit}
            style={styles.submitBtn}
          >
            {submitting ? (
              <ActivityIndicator color={COLORS.vault} />
            ) : (
              <Text style={styles.submitText}>SUBMIT FEEDBACK</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.7)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 12,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.ink },
  sub: { fontSize: 12.5, color: COLORS.inkSoft },
  starsRow: { flexDirection: 'row', gap: 8 },
  starBtn: {
    padding: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.rule,
    backgroundColor: COLORS.mist,
  },
  starBtnActive: { borderColor: COLORS.gold, backgroundColor: '#FFFBEB' },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  catChip: {
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.rule,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  catChipActive: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  catText: { fontSize: 11.5, fontWeight: '600', color: COLORS.inkSoft },
  catTextActive: { color: COLORS.vault },
  input: {
    minHeight: 90,
    borderWidth: 1,
    borderColor: COLORS.rule,
    borderRadius: 12,
    padding: 12,
    fontSize: 13,
    color: COLORS.ink,
    textAlignVertical: 'top',
  },
  submitBtn: {
    borderRadius: RADII.pill,
    backgroundColor: COLORS.gold,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: { fontSize: 12.5, fontWeight: '800', color: COLORS.vault, letterSpacing: 0.6 },
});
