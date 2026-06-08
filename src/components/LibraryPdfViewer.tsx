import { useAuthStore } from '@/stores/auth';
import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { getLibraryPdfViewUrl } from '@/lib/library-pdf';
import { colors } from '@/constants/theme';

type Props = { pdfId: string };

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return globalThis.btoa(binary);
}

function buildPdfHtml(base64: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, user-scalable=yes" />
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; background: #525659; }
    embed { width: 100%; height: 100%; border: none; }
  </style>
</head>
<body>
  <embed src="data:application/pdf;base64,${base64}" type="application/pdf" />
</body>
</html>`;
}

export function LibraryPdfViewer({ pdfId }: Props) {
  const token = useAuthStore((s) => s.accessToken);
  const [html, setHtml] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    (async () => {
      if (!token) {
        setError('Sign in required to view this PDF');
        setLoading(false);
        return;
      }

      setLoading(true);
      setError('');
      setHtml(null);

      try {
        const res = await fetch(getLibraryPdfViewUrl(pdfId), {
          headers: {
            Authorization: `Bearer ${token}`,
            'X-Client': 'native',
          },
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const buffer = await res.arrayBuffer();
        const base64 = arrayBufferToBase64(buffer);
        if (!cancelled) {
          setHtml(buildPdfHtml(base64));
        }
      } catch {
        if (!cancelled) {
          setError('Failed to load PDF. Please try again.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pdfId, token]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={styles.loadingText}>Loading PDF…</Text>
      </View>
    );
  }

  if (error || !html) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error || 'PDF unavailable'}</Text>
      </View>
    );
  }

  return (
    <WebView
      source={{ html }}
      style={styles.web}
      originWhitelist={['*']}
      scalesPageToFit
      startInLoadingState
      renderLoading={() => (
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} size="large" />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  web: {
    flex: 1,
    backgroundColor: '#525659',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 13,
    color: colors.gray500,
  },
  error: {
    fontSize: 14,
    color: colors.gray600,
    textAlign: 'center',
    lineHeight: 20,
  },
});
