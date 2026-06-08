import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/theme';
import type { PaginationMeta } from '@/lib/pagination';

type Props = {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
};

export function ListPagination({ pagination, onPageChange }: Props) {
  const { page, total, limit, hasMore } = pagination;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (total <= limit && !hasMore) return null;

  return (
    <View style={styles.row}>
      <Pressable
        disabled={page <= 1}
        onPress={() => onPageChange(page - 1)}
        style={[styles.btn, page <= 1 && styles.disabled]}
      >
        <Text style={styles.btnText}>Previous</Text>
      </Pressable>
      <Text style={styles.meta}>
        Page {page} of {totalPages}
      </Text>
      <Pressable
        disabled={!hasMore && page >= totalPages}
        onPress={() => onPageChange(page + 1)}
        style={[styles.btn, !hasMore && page >= totalPages && styles.disabled]}
      >
        <Text style={styles.btnText}>Next</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
  },
  btn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.gray200,
  },
  disabled: { opacity: 0.4 },
  btnText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  meta: { fontSize: 12, color: colors.gray500 },
});
