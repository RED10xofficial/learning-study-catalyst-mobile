import { StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors } from '@/constants/theme';

type Props = {
  html: string | null;
};

function wrapDescriptionHtml(body: string): string {
  return `<!DOCTYPE html><html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
<style>
  body { font-family: -apple-system, system-ui, sans-serif; font-size: 14px; line-height: 1.7;
    color: #374151; margin: 0; padding: 0; }
  p { margin: 0 0 0.75em; }
  ul, ol { margin: 0 0 0.75em; padding-left: 1.25em; }
  strong { font-weight: 600; }
</style></head><body>${body}</body></html>`;
}

export function QuestionDescription({ html }: Props) {
  if (!html?.trim()) {
    return (
      <Text style={styles.empty}>No explanation provided for this question.</Text>
    );
  }

  const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const useWebView = html.includes('<');

  if (!useWebView) {
    return <Text style={styles.plain}>{plain}</Text>;
  }

  return (
    <View style={styles.webWrap}>
      <WebView
        originWhitelist={['*']}
        scrollEnabled={false}
        showsVerticalScrollIndicator={false}
        source={{ html: wrapDescriptionHtml(html) }}
        style={styles.webview}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { fontSize: 14, color: colors.gray400, fontStyle: 'italic' },
  plain: { fontSize: 14, color: colors.gray600, lineHeight: 22 },
  webWrap: { height: 140, width: '100%' },
  webview: { height: 140, backgroundColor: 'transparent' },
});
