import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { LibraryMediaCard } from '@/components/LibraryMediaCard';
import { LibraryMediaModal } from '@/components/LibraryMediaModal';
import { LibraryPdfViewer } from '@/components/LibraryPdfViewer';
import { LibraryVideoPlayer } from '@/components/LibraryVideoPlayer';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { PageHeader } from '@/components/ui/PageHeader';
import { Screen } from '@/components/ui/Screen';
import { SCREEN_EDGE_PADDING } from '@/constants/layout';
import { colors } from '@/constants/theme';
import { listLibraryPdfs, listLibraryVideos, type LibraryPdf, type LibraryVideo } from '@/lib/library-api';
import { getLibraryVideoThumbnailUri } from '@/lib/library-thumbnail';

const GRID_GAP = 12;

function mediaTitle(title: string | null, fallback: string): string {
  return title?.trim() || fallback;
}

export default function LibraryUnitScreen() {
  const { unitId, unitName } = useLocalSearchParams<{ unitId: string; unitName?: string }>();
  const { width: screenWidth } = useWindowDimensions();
  const cardWidth = (screenWidth - SCREEN_EDGE_PADDING * 2 - GRID_GAP) / 2;
  const [videos, setVideos] = useState<LibraryVideo[]>([]);
  const [pdfs, setPdfs] = useState<LibraryPdf[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeVideo, setActiveVideo] = useState<LibraryVideo | null>(null);
  const [activePdf, setActivePdf] = useState<LibraryPdf | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const [vRes, pRes] = await Promise.all([
      listLibraryVideos({ unitId }),
      listLibraryPdfs({ unitId }),
    ]);
    if (vRes.data?.libraryVideos) setVideos(vRes.data.libraryVideos);
    if (pRes.data?.libraryPdfs) setPdfs(pRes.data.libraryPdfs);
    setLoading(false);
  }, [unitId]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Screen scroll={false}>
      <PageHeader
        title={unitName ?? 'Library unit'}
        subtitle="Videos and PDFs"
      />
      {loading ? (
        <LoadingSpinner />
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionTitle}>Videos</Text>
          {videos.length === 0 ? (
            <Text style={styles.empty}>No videos in this unit.</Text>
          ) : (
            <View style={styles.grid}>
              {videos.map((video) => (
                <LibraryMediaCard
                  key={video.id}
                  kind="video"
                  title={mediaTitle(video.title, 'Video')}
                  thumbnailUri={getLibraryVideoThumbnailUri(video)}
                  accessType={video.accessType}
                  style={{ width: cardWidth }}
                  onPress={() => setActiveVideo(video)}
                />
              ))}
            </View>
          )}

          <Text style={[styles.sectionTitle, styles.sectionSpaced]}>PDFs</Text>
          {pdfs.length === 0 ? (
            <Text style={styles.empty}>No PDFs in this unit.</Text>
          ) : (
            <View style={styles.grid}>
              {pdfs.map((pdf) => (
                <LibraryMediaCard
                  key={pdf.id}
                  kind="pdf"
                  title={mediaTitle(pdf.title, 'PDF')}
                  accessType={pdf.accessType}
                  style={{ width: cardWidth }}
                  onPress={() => setActivePdf(pdf)}
                />
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <LibraryMediaModal
        visible={!!activeVideo}
        variant="video"
        title={activeVideo ? mediaTitle(activeVideo.title, 'Video') : ''}
        onClose={() => setActiveVideo(null)}
      >
        {activeVideo ? (
          <LibraryVideoPlayer videoId={activeVideo.id} isYoutube={activeVideo.isYoutube} />
        ) : null}
      </LibraryMediaModal>

      <LibraryMediaModal
        visible={!!activePdf}
        variant="pdf"
        title={activePdf ? mediaTitle(activePdf.title, 'PDF') : ''}
        onClose={() => setActivePdf(null)}
      >
        {activePdf ? <LibraryPdfViewer pdfId={activePdf.id} /> : null}
      </LibraryMediaModal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SCREEN_EDGE_PADDING,
    paddingBottom: 24,
    flexGrow: 1,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.gray800,
    marginBottom: 12,
    textTransform: 'capitalize',
  },
  sectionSpaced: {
    marginTop: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  empty: {
    fontSize: 13,
    color: colors.gray500,
    marginBottom: 4,
  },
});
